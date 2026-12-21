import { Hono, type Context } from "hono";
import type { PipelineStage } from "mongoose";
import { z } from "zod";
import { AdvanceUser, AssignedTenant, Property, Room, TenantTransaction, User, type UserDoc } from "../models";
import { assertPropertyAccess, propertyFromRequest, type AppEnv } from "../lib/auth";
import {
  badRequest,
  conflict,
  forbidden,
  HttpError,
  notFound,
  ok,
  created,
  pageParams,
  paginated,
  readJson,
  toId,
} from "../lib/http";
import { emailLayout, escapeHtml, sendMail } from "../lib/mail";
import { notify } from "../lib/notify";
import { serializeUser } from "../lib/serialize";
import { filesFrom, uploadFile } from "../lib/upload";
import { recalcStay } from "../services/balance";
import {
  accessibleStayOfUser,
  avatarUrl,
  dayOfMonth,
  dueDates,
  formatDay,
  guestRowById,
  refreshOccupied,
  releaseBed,
  searchStage,
  stayJoins,
  toAllGuestRow,
  toGuestRow,
} from "../services/tenants-query";

/**
 * Tenants / guests: stay lists and stats, recording a payment or changing a stay's rent terms,
 * closing a stay (tenant leaves), advance bookings, rent reminder emails, and the guest profile
 * (details, photo, ID documents, agreement).
 */
const r = new Hono<AppEnv>();

/** Loads a stay by id and checks the caller can open its property. */
async function loadStay(c: Context<AppEnv>, rawId: string) {
  const stay = await AssignedTenant.findById(toId(rawId, "tenant id")).lean();
  if (!stay) throw notFound("Guest stay not found");
  await assertPropertyAccess(c.get("user"), stay.propertyId);
  return stay;
}

const PAYMENT_STATUSES = ["Paid", "Pending", "Partial"] as const;
const PAYMENT_METHODS = ["UPI", "Online", "Cash"] as const;

/** The frontend sends "partial" lowercase from one filter; accept any case. */
function paymentStatusParam(v: string | undefined) {
  if (!v) return undefined;
  const hit = PAYMENT_STATUSES.find((s) => s.toLowerCase() === v.trim().toLowerCase());
  if (!hit) throw badRequest("Invalid paymentStatus (use Paid, Pending or Partial)");
  return hit;
}

const money = (n: number, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
};

// ---------------------------------------------------------------------------------------------
// Lists & stats
// ---------------------------------------------------------------------------------------------

/** Active stays of a property, paginated, filterable by floor / room / payment status / search. */
r.get("/assigned-tenants/active", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const { page, limit, skip } = pageParams(c, 10);
  const q = c.req.query();

  const match: Record<string, unknown> = { propertyId, isActive: true };
  if (q.floorId) match.floorId = toId(q.floorId, "floorId");
  if (q.roomId) match.roomId = toId(q.roomId, "roomId");
  const status = paymentStatusParam(q.paymentStatus);
  if (status) match.paymentStatus = status;

  const search = searchStage(q.search);
  const pipeline: PipelineStage[] = [
    { $match: match },
    ...stayJoins(),
    ...(search ? [search] : []),
    { $sort: { "floor.floorNumber": 1, "room.roomSortIndex": 1, "room.roomNumber": 1, "bed.bedNumber": 1, _id: 1 } },
    { $facet: { items: [{ $skip: skip }, { $limit: limit }], total: [{ $count: "n" }] } },
  ];
  const [res] = await AssignedTenant.aggregate<{ items: Parameters<typeof toGuestRow>[0][]; total: { n: number }[] }>(
    pipeline
  );
  return paginated(c, res.items.map(toGuestRow), page, limit, res.total[0]?.n ?? 0);
});

/** Every stay of a property (past ones included), newest first, cursor paginated. type=Refund|Due filters. */
r.get("/assigned-tenants/all", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const q = c.req.query();
  const limit = Math.min(100, Math.max(1, parseInt(q.limit ?? "12", 10) || 12));

  const match: Record<string, unknown> = { propertyId };
  if (q.cursor) match._id = { $lt: toId(q.cursor, "cursor") };
  if (q.type === "Refund") match.refundAmount = { $gt: 0 };
  else if (q.type === "Due") match.totalDue = { $gt: 0 };
  else if (q.type && q.type !== "All") throw badRequest("Invalid type (use Refund, Due or All)");

  const search = searchStage(q.search);
  const pipeline: PipelineStage[] = search
    ? [{ $match: match }, ...stayJoins(), search, { $sort: { _id: -1 } }, { $limit: limit + 1 }]
    : [{ $match: match }, { $sort: { _id: -1 } }, { $limit: limit + 1 }, ...stayJoins()];
  const stays = await AssignedTenant.aggregate<Parameters<typeof toAllGuestRow>[0]>(pipeline);

  const hasMore = stays.length > limit;
  const page = stays.slice(0, limit);
  const cursor = hasMore ? String(page[page.length - 1]._id) : undefined;
  return c.json({
    statusCode: 200,
    success: true,
    message: "Success",
    code: 200,
    data: page.map(toAllGuestRow),
    cursor,
    nextCursor: cursor,
  });
});

/** Distinct guests of a property: total, currently staying, and past-only. */
r.get("/assigned-tenants/stats", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const [all, active] = await Promise.all([
    AssignedTenant.distinct("userId", { propertyId }),
    AssignedTenant.distinct("userId", { propertyId, isActive: true }),
  ]);
  return ok(c, {
    totalTenants: all.length,
    activeTenants: active.length,
    inactiveTenants: all.length - active.length,
  });
});

// ---------------------------------------------------------------------------------------------
// Update a stay: record a payment and/or change rent terms
// ---------------------------------------------------------------------------------------------

const optNum = (schema: z.ZodNumber) =>
  z.preprocess((v) => (v === "" || v === null ? undefined : v), schema.optional());

const updateStaySchema = z
  .object({
    // "Record Payment" sheet: amount received now
    paidAmount: optNum(z.coerce.number().positive("Paid amount must be more than 0")),
    paymentMethod: z.enum(PAYMENT_METHODS).optional(),
    paymentDate: z.coerce.date().optional(),
    note: z.string().trim().max(500).optional(),
    // "Change Due Cycle" sheet
    startDate: z.coerce.date().optional(),
    rentStartDay: optNum(z.coerce.number().int().min(1).max(31)),
    nextDueDate: z.coerce.date().optional(),
    // rent terms
    totalAmount: optNum(z.coerce.number().min(0, "Rent cannot be negative")),
    discountAmount: optNum(z.coerce.number().min(0, "Discount cannot be negative")),
    discountNote: z.string().trim().max(500).optional(),
    securityAmount: optNum(z.coerce.number().min(0, "Security deposit cannot be negative")),
  })
  .refine((b) => Object.values(b).some((v) => v !== undefined), { message: "Nothing to update" });

r.patch("/update/assigned-tenants/:id", async (c) => {
  const stay = await loadStay(c, c.req.param("id"));
  const body = updateStaySchema.parse(await readJson(c));
  const user = c.get("user");

  const set: Record<string, unknown> = {};
  if (body.startDate) {
    set.startDate = body.startDate;
    set.rentStartDay = dayOfMonth(body.startDate);
  }
  if (body.nextDueDate) set.rentStartDay = dayOfMonth(body.nextDueDate);
  if (body.rentStartDay !== undefined) set.rentStartDay = body.rentStartDay;
  if (body.totalAmount !== undefined) set.totalAmount = body.totalAmount;
  if (body.discountAmount !== undefined) set.discountAmount = body.discountAmount;
  if (body.discountNote !== undefined) set.discountNote = body.discountNote;
  if (body.securityAmount !== undefined) set.securityAmount = body.securityAmount;
  if (body.paymentMethod) set.paymentMethod = body.paymentMethod;

  const rent = (set.totalAmount as number | undefined) ?? stay.totalAmount ?? 0;
  const discount = (set.discountAmount as number | undefined) ?? stay.discountAmount ?? 0;
  if (discount > rent) throw badRequest("Discount cannot be more than the rent");

  if (Object.keys(set).length) await AssignedTenant.updateOne({ _id: stay._id }, { $set: set });

  if (body.paidAmount !== undefined) {
    const method = body.paymentMethod ?? (stay.paymentMethod as (typeof PAYMENT_METHODS)[number]) ?? "Cash";
    await recalcStay(stay._id);
    const fresh = await AssignedTenant.findById(stay._id, { pendingAmount: 1 }).lean();
    const pending = fresh?.pendingAmount ?? 0;
    await TenantTransaction.create({
      userId: stay.userId,
      assignedTenantId: stay._id,
      propertyId: stay.propertyId,
      amount: body.paidAmount,
      type: "rent",
      category: "rent",
      direction: "income",
      method,
      date: body.paymentDate ?? new Date(),
      note: body.note || (body.paidAmount < pending ? "Partial rent payment" : "Rent payment"),
      createdById: user._id,
    });
    const tenant = await User.findById(stay.userId, { name: 1 }).lean();
    await notify({
      propertyId: stay.propertyId,
      title: "Paid Rent",
      type: "payment",
      tenantId: stay.userId,
      message: `${tenant?.name?.trim() || "Guest"} paid ${money(body.paidAmount, user.currency ?? "INR")} via ${method}`,
    });
  }

  await recalcStay(stay._id);
  const row = await guestRowById(stay._id);
  return ok(c, row, body.paidAmount !== undefined ? "Payment recorded" : "Guest updated successfully");
});

// ---------------------------------------------------------------------------------------------
// Close a stay (guest leaves)
// ---------------------------------------------------------------------------------------------

const closeStaySchema = z.object({
  // true: settle the outstanding balance from the security deposit
  adjust: z.boolean().default(false),
  endDate: z.coerce.date().optional(),
});

r.patch("/assigned-tenants/:id/close-stay", async (c) => {
  const stay = await loadStay(c, c.req.param("id"));
  const body = closeStaySchema.parse(await readJson(c));
  const user = c.get("user");
  if (!stay.isActive) throw conflict("This guest has already left");

  const endDate = body.endDate ?? new Date();
  if (stay.startDate && endDate < new Date(stay.startDate)) throw badRequest("Leaving date cannot be before the joining date");

  // Close atomically so a double click cannot free the bed twice.
  const closed = await AssignedTenant.findOneAndUpdate(
    { _id: stay._id, isActive: true },
    { $set: { isActive: false, endDate, closedBy: user._id } },
    { new: true }
  ).lean();
  if (!closed) throw conflict("This guest has already left");

  // Balance as of the leaving date (charges after it no longer count).
  await recalcStay(stay._id);
  const afterClose = await AssignedTenant.findById(stay._id, { totalDue: 1, securityAmount: 1 }).lean();
  const balance = afterClose?.totalDue ?? 0;
  const security = Math.max(0, afterClose?.securityAmount ?? 0);
  const due = Math.max(0, balance);
  const credit = Math.max(0, -balance);

  const adjusted = body.adjust ? Math.min(security, due) : 0;
  const refundAmount = Math.round((security - adjusted + credit) * 100) / 100;

  if (adjusted > 0) {
    await TenantTransaction.create({
      userId: stay.userId,
      assignedTenantId: stay._id,
      propertyId: stay.propertyId,
      amount: adjusted,
      type: "adjustment",
      category: "security",
      direction: "income",
      method: "Cash",
      date: endDate,
      note: "Adjusted from security deposit at move-out",
      createdById: user._id,
    });
  }
  await AssignedTenant.updateOne({ _id: stay._id }, { $set: { refundAmount, adjustedFromSecurity: adjusted } });
  if (adjusted > 0) await recalcStay(stay._id);

  await Promise.all([releaseBed(stay.bedId, stay.roomId), refreshOccupied(stay.userId)]);

  const tenant = await User.findById(stay.userId, { name: 1 }).lean();
  const remainingDue = Math.round((due - adjusted) * 100) / 100;
  const cur = user.currency ?? "INR";
  await notify({
    propertyId: stay.propertyId,
    title: "Tenant Left",
    type: "assignment",
    tenantId: stay.userId,
    message:
      `${tenant?.name?.trim() || "Guest"} left.` +
      (adjusted > 0 ? ` ${money(adjusted, cur)} adjusted from security.` : "") +
      (remainingDue > 0 ? ` Remaining due ${money(remainingDue, cur)}.` : "") +
      (refundAmount > 0 ? ` Refund ${money(refundAmount, cur)}.` : ""),
  });

  const row = await guestRowById(stay._id);
  return ok(
    c,
    { ...row, settlement: { due, security, adjustedFromSecurity: adjusted, refundAmount, remainingDue } },
    "Guest removed successfully"
  );
});

// ---------------------------------------------------------------------------------------------
// Advance bookings
// ---------------------------------------------------------------------------------------------

r.get("/advance-user", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const q = c.req.query();
  const limit = Math.min(100, Math.max(1, parseInt(q.limit ?? "9", 10) || 9));
  const match: Record<string, unknown> = { propertyId };
  if (q.cursor) match._id = { $lt: toId(q.cursor, "cursor") };

  const list = await AdvanceUser.find(match).sort({ _id: -1 }).limit(limit + 1).lean();
  const advanceUsers = list.slice(0, limit);
  const nextCursor = list.length > limit ? String(advanceUsers[advanceUsers.length - 1]._id) : undefined;
  // The hook reads advanceUsers / nextCursor at the top level of the body.
  return c.json({
    statusCode: 200,
    success: true,
    message: "Success",
    code: 200,
    data: { advanceUsers, nextCursor },
    advanceUsers,
    nextCursor,
  });
});

const advanceUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^91[6-9][0-9]{9}$/, "Please enter a valid phone number"),
  email: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.string().trim().toLowerCase().email("Invalid email format").optional()
  ),
  notes: z.string().trim().max(1000).optional(),
  advancePaidAmount: z.coerce.number().min(0, "Advance paid amount must be a positive number"),
  paymentDate: z.coerce.date().optional(),
  propertyId: z.string(),
});

r.post("/advance-user/add", async (c) => {
  const raw = await readJson(c);
  const propertyId = await propertyFromRequest(c, raw);
  const body = advanceUserSchema.parse(raw);
  const doc = await AdvanceUser.create({
    name: body.name,
    phoneNumber: body.phoneNumber,
    email: body.email,
    notes: body.notes || undefined,
    advancePaidAmount: body.advancePaidAmount,
    paymentDate: body.paymentDate ?? new Date(),
    propertyId,
  });
  return created(c, doc.toObject(), "Advance booking added");
});

r.delete("/advance-user", async (c) => {
  const id = toId(c.req.query("id"), "id");
  const doc = await AdvanceUser.findById(id, { propertyId: 1 }).lean();
  if (!doc) throw notFound("Advance booking not found");
  await assertPropertyAccess(c.get("user"), doc.propertyId);
  await AdvanceUser.deleteOne({ _id: id });
  return ok(c, { _id: id }, "Advance booking deleted");
});

// ---------------------------------------------------------------------------------------------
// Rent reminder emails
// ---------------------------------------------------------------------------------------------

const reminderSchema = z
  .object({
    userId: z.string().optional(),
    userIds: z.array(z.string()).max(200).optional(),
    email: z.string().optional(), // shown in the dialog; the address on file is what we use
    propertyId: z.string().optional(),
  })
  .refine((b) => b.userId || b.userIds?.length, { message: "Select at least one guest" });

r.post("/sentRentReminder", async (c) => {
  const body = reminderSchema.parse(await readJson(c));
  const caller = c.get("user");
  const ids = [...new Set([...(body.userIds ?? []), ...(body.userId ? [body.userId] : [])])].map((id) =>
    toId(id, "userId")
  );
  const propertyId = body.propertyId ? await assertPropertyAccess(caller, body.propertyId) : undefined;
  const cur = caller.currency ?? "INR";

  let sent = 0;
  const skipped = { noEmail: 0, nothingDue: 0, notFound: 0 };
  let failed = 0;

  for (const userId of ids) {
    const stay = await accessibleStayOfUser(caller, userId, { propertyId, activeOnly: true });
    if (!stay) {
      skipped.notFound++;
      continue;
    }
    const tenant = await User.findById(userId, { name: 1, email: 1 }).lean();
    const email = tenant?.email?.trim();
    if (!email || !z.string().email().safeParse(email).success) {
      skipped.noEmail++;
      continue;
    }
    await recalcStay(stay._id);
    const fresh = (await AssignedTenant.findById(stay._id).lean()) ?? stay;
    const pending = fresh.pendingAmount ?? 0;
    if (pending <= 0) {
      skipped.nothingDue++;
      continue;
    }
    const [property, room] = await Promise.all([
      Property.findById(stay.propertyId, { name: 1 }).lean(),
      Room.findById(stay.roomId, { roomNumber: 1 }).lean(),
    ]);
    const { dueDate } = dueDates(fresh);
    const name = escapeHtml(tenant?.name?.trim() || "there");
    const propName = escapeHtml(property?.name ?? "your hostel");
    try {
      await sendMail({
        to: email,
        subject: `Rent reminder: ${money(pending, cur)} due at ${property?.name ?? "your hostel"}`,
        html: emailLayout(
          "Rent payment reminder",
          `<p>Hi ${name},</p>
           <p>This is a friendly reminder that you have an outstanding balance at <b>${propName}</b>.</p>
           <table style="border-collapse:collapse;margin:12px 0">
             <tr><td style="padding:4px 12px 4px 0;color:#666">Amount due</td><td style="padding:4px 0"><b>${escapeHtml(money(pending, cur))}</b></td></tr>
             ${room?.roomNumber ? `<tr><td style="padding:4px 12px 4px 0;color:#666">Room</td><td style="padding:4px 0">${escapeHtml(room.roomNumber)}</td></tr>` : ""}
             ${dueDate ? `<tr><td style="padding:4px 12px 4px 0;color:#666">Rent due on</td><td style="padding:4px 0">${escapeHtml(formatDay(dueDate))}</td></tr>` : ""}
           </table>
           <p>Please pay at the earliest. If you have already paid, please ignore this email.</p>`
        ),
      });
      sent++;
    } catch (err) {
      console.error("[tenants] rent reminder failed", err);
      failed++;
    }
  }

  const skippedTotal = skipped.noEmail + skipped.nothingDue + skipped.notFound;
  if (ids.length === 1 && sent === 0) {
    if (skipped.notFound) throw notFound("No active stay found for this guest in your properties");
    if (skipped.noEmail) throw badRequest("This guest has no email address on file, so no reminder was sent");
    if (skipped.nothingDue) throw badRequest("This guest has no pending dues");
    throw new HttpError(502, "Could not send the reminder email, please try again");
  }
  if (sent === 0 && failed > 0) throw new HttpError(502, "Could not send the reminder emails, please try again");

  const parts = [`Reminder sent to ${sent} guest${sent === 1 ? "" : "s"}`];
  if (skipped.noEmail) parts.push(`${skipped.noEmail} skipped (no email)`);
  if (skipped.nothingDue) parts.push(`${skipped.nothingDue} skipped (nothing due)`);
  if (skipped.notFound) parts.push(`${skipped.notFound} skipped (no active stay)`);
  if (failed) parts.push(`${failed} failed`);
  return ok(c, { sent, skipped: { ...skipped, total: skippedTotal }, failed }, parts.join(", "));
});

// ---------------------------------------------------------------------------------------------
// Guest profile
// ---------------------------------------------------------------------------------------------

/**
 * Resolves the tenant user the caller is allowed to open. `rawId` is the user id (what the
 * frontend links with); a stay id is accepted as well. 404 if unknown, 403 if the tenant has no
 * stay in any property the caller can open.
 */
async function loadGuest(c: Context<AppEnv>, rawId: string | undefined) {
  const id = toId(rawId, "userId");
  let tenant = await User.findById(id).lean<UserDoc>();
  if (!tenant) {
    const stayById = await AssignedTenant.findById(id, { userId: 1 }).lean();
    if (stayById) tenant = await User.findById(stayById.userId).lean<UserDoc>();
  }
  if (!tenant) throw notFound("Guest not found");
  const stay = await accessibleStayOfUser(c.get("user"), tenant._id);
  if (!stay) throw forbidden("You do not have access to this guest");
  return { tenant, stay };
}

const VERIFICATION_KEYS = ["rentingTerms", "idVerification", "backgroundCheck", "policeVerification"] as const;

function guestUser(u: UserDoc) {
  const base = serializeUser(u) as Record<string, unknown>;
  delete base.googleId;
  const v = (u.verifications ?? {}) as Record<string, { status?: string; reviewedAt?: Date | null; notes?: string } | undefined>;
  return {
    ...base,
    email: u.email ?? "",
    phoneNumber: u.phoneNumber ?? "",
    profileImgUrl: u.profileImgUrl || avatarUrl(u.name),
    guardianDetails: {
      fatherName: "",
      fatherContact: "",
      motherName: "",
      localGuardianName: "",
      localGuardianPhone: "",
      localGuardianAddress: "",
      ...(u.guardianDetails ?? {}),
    },
    verificationDocuments: {
      idFrontImageUrl: u.verificationDocuments?.idFrontImageUrl ?? null,
      idBackImageUrl: u.verificationDocuments?.idBackImageUrl ?? null,
      agreementUrl: u.verificationDocuments?.agreementUrl ?? null,
    },
    verifications: Object.fromEntries(
      VERIFICATION_KEYS.map((k) => [
        k,
        { status: v[k]?.status || "pending", reviewedAt: v[k]?.reviewedAt ?? null, notes: v[k]?.notes ?? "" },
      ])
    ),
  };
}

r.get("/profile/get/user/:id", async (c) => {
  const { tenant, stay } = await loadGuest(c, c.req.param("id"));
  const [row, property] = await Promise.all([
    guestRowById(stay._id),
    Property.findById(stay.propertyId, { name: 1 }).lean(),
  ]);
  return ok(c, {
    user: guestUser(tenant),
    rentalDetails: {
      assignedTenantId: String(stay._id),
      propertyId: String(stay.propertyId),
      propertyName: property?.name ?? "",
      fullName: tenant.name,
      isActive: Boolean(stay.isActive),
      totalDues: row?.totalDue ?? 0,
      pendingAmount: row?.pendingAmount ?? 0,
      paymentStatus: row?.paymentStatus ?? "Pending",
      fixedMonthlyRent: row?.totalAmount ?? 0,
      discountAmount: row?.discountAmount ?? 0,
      securityDeposit: row?.securityAmount ?? 0,
      refundAmount: row?.refundAmount ?? 0,
      adjustedFromSecurity: row?.adjustedFromSecurity ?? 0,
      addRentOn: stay.rentStartDay ? String(stay.rentStartDay) : "",
      rentStartDay: stay.rentStartDay ?? null,
      nextDueDate: row?.nextDueDate ?? null,
      floorNumber: row?.floorNumber ?? null,
      roomNumber: row?.roomNumber ?? "",
      bedNumber: row?.bedNumber ?? "",
      dateOfJoining: stay.startDate ?? null,
      moveOutDate: stay.isActive ? undefined : formatDay(stay.endDate),
      // Not stored anywhere in the data; kept for the profile cards.
      noticePeriodDays: "N/A",
      agreementPeriodMonths: "N/A",
    },
  });
});

const optText = z.string().trim().max(500).optional();
const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100).optional(),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\+?\d{10,15}$/, "Enter a valid phone number")
    .optional(),
  email: z.preprocess(
    (v) => (v === null ? "" : v),
    z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email")]).optional()
  ),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  dateOfBirth: z.preprocess((v) => (v === "" || v === null ? undefined : v), z.coerce.date().optional()),
  tenantType: z.enum(["Student", "Working", "Other"]).optional(),
  bloodGroup: optText,
  courseYear: optText,
  officeOrCollegeName: optText,
  instituteId: optText,
  govtIdNumber: optText,
  permanentAddress: optText,
  currentAddress: optText,
  nationality: optText,
  motherTongue: optText,
  city: optText,
  state: optText,
  country: optText,
  guardianDetails: z
    .object({
      fatherName: optText,
      fatherContact: optText,
      motherName: optText,
      localGuardianName: optText,
      localGuardianPhone: optText,
      localGuardianAddress: optText,
    })
    .optional(),
});

r.patch("/profile/update", async (c) => {
  const raw = await readJson(c);
  const { tenant } = await loadGuest(c, c.req.query("userId") || (raw.userId as string | undefined));
  const { guardianDetails, email, ...fields } = profileSchema.parse(raw);

  const set: Record<string, unknown> = {};
  const unset: Record<string, 1> = {};
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) set[k] = v;
  for (const [k, v] of Object.entries(guardianDetails ?? {})) if (v !== undefined) set[`guardianDetails.${k}`] = v;
  if (email === "") unset.email = 1; // sparse unique index: remove rather than store ""
  else if (email) set.email = email;

  if (set.phoneNumber && set.phoneNumber !== tenant.phoneNumber) {
    if (await User.exists({ phoneNumber: set.phoneNumber, _id: { $ne: tenant._id } }))
      throw conflict("This phone number is already used by another account");
  }
  if (set.email && set.email !== tenant.email) {
    if (await User.exists({ email: set.email, _id: { $ne: tenant._id } }))
      throw conflict("This email is already used by another account");
  }
  if (!Object.keys(set).length && !Object.keys(unset).length) throw badRequest("Nothing to update");

  const updated = await User.findByIdAndUpdate(
    tenant._id,
    { ...(Object.keys(set).length ? { $set: set } : {}), ...(Object.keys(unset).length ? { $unset: unset } : {}) },
    { new: true, runValidators: true }
  ).lean<UserDoc>();
  return ok(c, guestUser(updated!), "Guest details updated");
});

const isImage = (f: File) => f.type.startsWith("image/");
const isDoc = (f: File) => isImage(f) || f.type === "application/pdf";

r.post("/profile/upload/:userId", async (c) => {
  const { tenant } = await loadGuest(c, c.req.param("userId"));
  const body = await c.req.parseBody({ all: true });
  const [file] = [...filesFrom(body, "image"), ...filesFrom(body, "profileImage"), ...filesFrom(body, "file")];
  if (!file) throw badRequest("Please choose an image to upload");
  if (!isImage(file)) throw badRequest("Profile photo must be an image");
  const url = await uploadFile(file, "user_profiles");
  await User.updateOne({ _id: tenant._id }, { $set: { profileImgUrl: url } });
  return ok(c, { profileImgUrl: url }, "Profile image updated");
});

r.patch("/profile/user/upload-documents/:userId", async (c) => {
  const { tenant } = await loadGuest(c, c.req.param("userId"));
  const body = await c.req.parseBody({ all: true });
  const [front] = filesFrom(body, "idFrontImageFile");
  const [back] = filesFrom(body, "idBackImageFile");
  if (!front && !back) throw badRequest("Please choose the front and/or back image of the ID");
  for (const f of [front, back]) if (f && !isDoc(f)) throw badRequest("ID documents must be JPG, PNG or PDF files");

  const [frontUrl, backUrl] = await Promise.all([
    front ? uploadFile(front, "user_documents") : undefined,
    back ? uploadFile(back, "user_documents") : undefined,
  ]);
  const set: Record<string, unknown> = { documentsUploadedAt: new Date() };
  if (frontUrl) set["verificationDocuments.idFrontImageUrl"] = frontUrl;
  if (backUrl) set["verificationDocuments.idBackImageUrl"] = backUrl;
  const updated = await User.findByIdAndUpdate(tenant._id, { $set: set }, { new: true }).lean<UserDoc>();
  return ok(c, guestUser(updated!).verificationDocuments, "Documents uploaded");
});

r.patch("/profile/user/upload-agreement/:userId", async (c) => {
  const { tenant } = await loadGuest(c, c.req.param("userId"));
  const body = await c.req.parseBody({ all: true });
  const [file] = filesFrom(body, "agreementFile");
  if (!file) throw badRequest("Please choose the agreement file");
  if (!isDoc(file)) throw badRequest("Agreement must be a PDF or an image");
  const url = await uploadFile(file, "user_agreements");
  const updated = await User.findByIdAndUpdate(
    tenant._id,
    { $set: { "verificationDocuments.agreementUrl": url, documentsUploadedAt: new Date() } },
    { new: true }
  ).lean<UserDoc>();
  return ok(c, guestUser(updated!).verificationDocuments, "Agreement uploaded");
});

export default r;
