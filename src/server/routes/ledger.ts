import { Hono, type Context } from "hono";
import { Types } from "mongoose";
import { z } from "zod";
import {
  AssignedTenant,
  Bed,
  DueCategory,
  DueCollection,
  Property,
  Room,
  TenantTransaction,
  User,
  type UserDoc,
} from "../models";
import { accessiblePropertyIds, assertPropertyAccess, propertyFromRequest, type AppEnv } from "../lib/auth";
import { badRequest, conflict, created, isId, notFound, ok, pageParams, paginated, readJson, toId } from "../lib/http";
import { emailLayout, escapeHtml, sendMail } from "../lib/mail";
import { notify } from "../lib/notify";
import {
  RENT_DUE_CATEGORY_ID,
  RENT_DUE_CATEGORY_NAME,
  cachedFields,
  calendarDay,
  cycleDay,
  cycleRent,
  loadLedgers,
  loadStayLedger,
  recalcStay,
  round,
  todayDay,
  type DueLean,
  type TxLean,
} from "../services/balance";
import { duesOfStays, dueState, passbookEntries, stayOfDue, type StayDoc } from "../services/ledger-views";
import { buildDuesReportPdf, fmtMoney } from "../services/ledger-pdf";

/**
 * Ledger: assigning a tenant to a bed, dues (charges), payments/adjustments, passbook, dues report.
 * Balance rules live in services/balance.ts; every money change ends with recalcStay().
 */
const r = new Hono<AppEnv>();

const METHODS = ["Cash", "UPI", "Online"] as const;
const CUSTOM_CATEGORY_ID = "681e1466f258881766c3c5b3";
/** How many past cycles add-tenant bills when the join date is in the past. */
const MAX_BACKFILL_CYCLES = 24;

const money = (label: string) =>
  z.coerce
    .number({ invalid_type_error: `${label} must be a number` })
    .min(0, `${label} cannot be negative`)
    .max(10_000_000, `${label} is too large`);
const positiveMoney = (label: string) =>
  z.coerce
    .number({ invalid_type_error: `${label} must be a number` })
    .positive(`${label} must be more than 0`)
    .max(10_000_000, `${label} is too large`);
const objectId = (label: string) => z.string({ required_error: `${label} is required` }).refine(isId, `Invalid ${label}`);
const emptyToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

const avatarUrl = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim() || "Guest")}&background=0D8ABC&color=fff`;
const fmtDay = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
const userName = async (id: Types.ObjectId) => (await User.findById(id, { name: 1 }).lean())?.name?.trim() || "Guest";

/** Recomputes the free beds of a room from its beds. */
async function refreshRoomAvailability(roomId: Types.ObjectId) {
  const available = await Bed.countDocuments({ roomId, rentStatus: "available" });
  await Room.updateOne({ _id: roomId }, { $set: { availableBeds: available } });
}

/** The stay of a tenant (user) the caller may open: active first, then the latest. */
async function stayOfTenant(c: Context<AppEnv>, userId: Types.ObjectId, propertyId?: Types.ObjectId) {
  const filter: Record<string, unknown> = { userId };
  if (propertyId) {
    filter.propertyId = propertyId;
  } else {
    filter.propertyId = { $in: await accessiblePropertyIds(c.get("user")) };
  }
  return AssignedTenant.findOne(filter).sort({ isActive: -1, startDate: -1, _id: -1 }).lean<StayDoc>();
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Assign a tenant to a bed
// ─────────────────────────────────────────────────────────────────────────────────────────────

const addTenantSchema = z.object({
  bedId: objectId("bedId"),
  name: z.string({ required_error: "Name is required" }).trim().min(1, "Name is required").max(100, "Name is too long"),
  email: z.preprocess(emptyToUndefined, z.string().trim().toLowerCase().email("Invalid email format").optional()),
  phoneNumber: z
    .string({ required_error: "Phone number is required" })
    .transform((s) => s.replace(/\D/g, ""))
    .transform((s) => (s.length === 10 ? `91${s}` : s))
    .refine((s) => /^91[6-9]\d{9}$/.test(s), "Please enter a valid phone number"),
  paidAmount: z.preprocess(emptyToUndefined, money("Paid amount").default(0)),
  paymentMethod: z.preprocess(emptyToUndefined, z.enum(METHODS).default("Cash")),
  discountAmount: z.preprocess(emptyToUndefined, money("Discount").default(0)),
  securityAmount: z.preprocess(emptyToUndefined, money("Security deposit").default(0)),
  joinDate: z.preprocess(
    emptyToUndefined,
    z.coerce.date({ invalid_type_error: "Invalid join date" }).default(() => new Date())
  ),
  /** Optional override of the room's rent for this tenant. */
  totalAmount: z.preprocess(emptyToUndefined, money("Rent").optional()),
});

r.post("/add-tenant", async (c) => {
  const body = addTenantSchema.parse(await readJson(c));
  const actor = c.get("user");

  const bed = await Bed.findById(body.bedId).lean();
  if (!bed) throw notFound("Bed not found");
  const room = await Room.findById(bed.roomId).lean();
  if (!room) throw notFound("Room not found");
  const propertyId = await assertPropertyAccess(actor, room.propertyId);

  if (bed.rentStatus === "occupied" || (await AssignedTenant.exists({ bedId: bed._id, isActive: true }))) {
    throw conflict("This bed is already occupied");
  }

  const roomRent = room.rentType === "private" ? room.privateRoomRent : room.sharedRentPerBed;
  const rent = body.totalAmount ?? Number(roomRent ?? 0);
  if (body.discountAmount > rent) throw badRequest("Discount cannot be more than the rent");

  // Find or create the tenant (users are unique by phone number).
  let tenant = await User.findOne({ phoneNumber: body.phoneNumber }).lean<UserDoc>();
  let createdUserId: Types.ObjectId | null = null;
  if (tenant) {
    if (tenant.role !== "user") throw conflict("This phone number belongs to a staff account");
    if (await AssignedTenant.exists({ userId: tenant._id, isActive: true })) {
      throw conflict("This guest already has an active stay");
    }
    if (!tenant.email && body.email && !(await User.exists({ email: body.email }))) {
      await User.updateOne({ _id: tenant._id }, { $set: { email: body.email } });
    }
  } else {
    if (body.email && (await User.exists({ email: body.email }))) {
      throw conflict("This email is already used by another account");
    }
    const doc = await User.create({
      name: body.name,
      phoneNumber: body.phoneNumber,
      ...(body.email ? { email: body.email } : {}),
      role: "user",
      status: "pending",
      profileImgUrl: avatarUrl(body.name),
      isOccupied: false,
    });
    tenant = doc.toObject() as UserDoc;
    createdUserId = doc._id;
  }

  // Claim the bed atomically so two assignments cannot both win.
  const claimed = await Bed.findOneAndUpdate(
    { _id: bed._id, rentStatus: { $ne: "occupied" } },
    { $set: { rentStatus: "occupied" } },
    { new: true }
  ).lean();
  if (!claimed) {
    if (createdUserId) await User.deleteOne({ _id: createdUserId });
    throw conflict("This bed is already occupied");
  }

  const joinDay = calendarDay(body.joinDate);
  const rentStartDay = joinDay.getUTCDate();
  const perCycle = cycleRent({ totalAmount: rent, discountAmount: body.discountAmount });
  let stayId: Types.ObjectId | null = null;

  try {
    const stay = await AssignedTenant.create({
      userId: tenant._id,
      propertyId,
      floorId: room.floorId ?? bed.floorId,
      roomId: room._id,
      bedId: bed._id,
      isActive: true,
      startDate: joinDay,
      totalAmount: rent,
      discountAmount: body.discountAmount,
      securityAmount: body.securityAmount,
      paymentMethod: body.paymentMethod,
      rentCycle: "monthly",
      rentStartDay,
      paymentStatus: "Pending",
      pendingAmount: perCycle,
    });
    stayId = stay._id;

    // Rent is billed in advance: the first cycle now, plus any cycle already started if the
    // join date is in the past (the daily cron bills the following ones).
    const today = todayDay();
    const cycleStarts = [joinDay];
    for (let k = 1; k <= MAX_BACKFILL_CYCLES; k++) {
      const d = cycleDay(joinDay.getUTCFullYear(), joinDay.getUTCMonth() + k, rentStartDay);
      if (d > today) break;
      cycleStarts.push(d);
    }
    if (perCycle > 0) {
      await DueCollection.insertMany(
        cycleStarts.map((dueDate) => ({
          amount: perCycle,
          categoryId: RENT_DUE_CATEGORY_ID,
          categoryName: RENT_DUE_CATEGORY_NAME,
          dueDate,
          propertyId,
          tenantId: tenant._id,
          assignedTenantId: stay._id,
          addedBy: actor._id,
        }))
      );
    }

    const base = {
      userId: tenant._id,
      assignedTenantId: stay._id,
      propertyId,
      direction: "income" as const,
      method: body.paymentMethod,
      date: new Date(),
      createdById: actor._id,
    };
    if (body.paidAmount > 0) {
      await TenantTransaction.create({
        ...base,
        amount: body.paidAmount,
        type: "rent",
        category: "rent",
        note: "Rent collected during bed assignment",
      });
    }
    if (body.securityAmount > 0) {
      await TenantTransaction.create({
        ...base,
        amount: body.securityAmount,
        type: "security",
        category: "security",
        note: "Security deposit collected during bed assignment",
      });
    }

    await Promise.all([
      refreshRoomAvailability(room._id),
      User.updateOne({ _id: tenant._id }, { $set: { isOccupied: true } }),
    ]);
    await recalcStay(stay._id);
  } catch (err) {
    // Undo what was written so the bed is not left half-assigned.
    await Promise.allSettled([
      stayId ? AssignedTenant.deleteOne({ _id: stayId }) : null,
      stayId ? DueCollection.deleteMany({ assignedTenantId: stayId }) : null,
      stayId ? TenantTransaction.deleteMany({ assignedTenantId: stayId }) : null,
      createdUserId ? User.deleteOne({ _id: createdUserId }) : null,
      Bed.updateOne({ _id: bed._id }, { $set: { rentStatus: "available" } }),
    ]);
    await refreshRoomAvailability(room._id).catch(() => undefined);
    throw err;
  }

  const symbol = actor.currency && actor.currency !== "INR" ? `${actor.currency} ` : "₹";
  await notify({
    propertyId,
    title: "Tenant Assigned with Payment",
    type: "assignment",
    tenantId: tenant._id,
    message: `${tenant.name} assigned to bed ${bed.bedNumber} in room ${room.roomNumber}. Paid ${symbol}${body.paidAmount}, Security ${symbol}${body.securityAmount}`,
  });

  const assignedTenant = await AssignedTenant.findById(stayId).lean();
  return created(
    c,
    {
      assignedTenant,
      bed: claimed,
      user: { _id: tenant._id, name: tenant.name, phoneNumber: tenant.phoneNumber, email: tenant.email ?? null },
    },
    "Bed assigned successfully"
  );
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Dues (charges)
// ─────────────────────────────────────────────────────────────────────────────────────────────

const addDueSchema = z.object({
  amount: positiveMoney("Amount"),
  categoryId: z.string({ required_error: "Select a category" }).refine(isId, "Select a category"),
  categoryName: z.string().trim().max(100, "Category name is too long").optional().default(""),
  tenantId: objectId("tenantId"),
  dueDate: z.preprocess(emptyToUndefined, z.coerce.date({ invalid_type_error: "Invalid due date" }).default(() => new Date())),
  propertyId: z.string().optional(),
  note: z.string().trim().max(500).optional(),
});

/** POST /add/dues — raises a charge against a tenant's stay. */
r.post("/add/dues", async (c) => {
  const raw = await readJson(c);
  const body = addDueSchema.parse(raw);
  const propertyId = await propertyFromRequest(c, raw);
  const actor = c.get("user");

  const category = await DueCategory.findById(body.categoryId).lean();
  if (!category) throw badRequest("Unknown due category");
  const categoryName = body.categoryId === CUSTOM_CATEGORY_ID ? body.categoryName : category.name;
  if (!categoryName) throw badRequest("Enter a name for the custom category");

  const tenantId = toId(body.tenantId, "tenantId");
  const stay = await stayOfTenant(c, tenantId, propertyId);
  if (!stay) throw notFound("This guest has no stay in this property");

  const dueDate = calendarDay(body.dueDate);
  if (!stay.isActive && stay.endDate && dueDate > calendarDay(stay.endDate)) {
    throw badRequest(`This guest left on ${fmtDay(calendarDay(stay.endDate))}; use a due date on or before that`);
  }

  const due = await DueCollection.create({
    amount: round(body.amount),
    categoryId: category._id,
    categoryName,
    dueDate,
    propertyId,
    tenantId,
    assignedTenantId: stay._id,
    addedBy: actor._id,
    ...(body.note ? { note: body.note } : {}),
  });
  await recalcStay(stay._id);
  await notify({
    propertyId,
    title: "Due added",
    type: "dues",
    tenantId,
    message: `Due added of ${due.amount} with category ${categoryName} for ${await userName(tenantId)}.`,
  });
  return created(c, due.toObject(), "Due added successfully");
});

const adjustDueSchema = z.object({
  dueId: objectId("dueId"),
  method: z.enum(METHODS, { errorMap: () => ({ message: "Select a payment method" }) }),
  note: z.string().trim().max(500, "Note is too long").optional().default(""),
  assignedTenantId: z.string().optional(),
});

/** POST /adjust/dues — the tenant paid this due: records an "adjustment" payment for what is still open on it. */
r.post("/adjust/dues", async (c) => {
  const body = adjustDueSchema.parse(await readJson(c));
  const actor = c.get("user");

  const due = await DueCollection.findById(body.dueId).lean<DueLean>();
  if (!due) throw notFound("Due not found");
  await assertPropertyAccess(actor, due.propertyId);

  let stay = await stayOfDue(due);
  if (!stay && body.assignedTenantId && isId(body.assignedTenantId)) {
    const s = await AssignedTenant.findById(body.assignedTenantId).lean<StayDoc>();
    if (s && String(s.userId) === String(due.tenantId) && String(s.propertyId) === String(due.propertyId)) stay = s;
  }
  if (!stay) throw conflict("This due does not belong to any stay of the guest");

  const state = dueState(await loadStayLedger(stay), due._id);
  if (!state) throw conflict("This due is outside the guest's stay");
  if (state.remaining <= 0.004) throw conflict("This due is already settled");

  const tx = await TenantTransaction.create({
    userId: stay.userId,
    assignedTenantId: stay._id,
    propertyId: stay.propertyId,
    amount: state.remaining,
    type: "adjustment",
    category: due.categoryName,
    direction: "income",
    method: body.method,
    date: new Date(),
    note: body.note || `${due.categoryName} adjusted`,
    createdById: actor._id,
    dueId: due._id,
  });
  await recalcStay(stay._id);

  await notify({
    propertyId: stay.propertyId,
    title: "Due adjusted",
    type: "dues",
    tenantId: stay.userId,
    message: `Due adjusted of ${state.remaining} with category ${due.categoryName} for ${await userName(stay.userId)}.`,
  });
  return ok(c, tx.toObject(), "Due adjusted successfully");
});

/** DELETE /due?dueId= — removes a charge raised by mistake. */
r.delete("/due", async (c) => {
  const dueId = toId(c.req.query("dueId"), "dueId");
  const due = await DueCollection.findById(dueId).lean<DueLean>();
  if (!due) throw notFound("Due not found");
  await assertPropertyAccess(c.get("user"), due.propertyId);

  const paidAgainst = await TenantTransaction.exists({ dueId: due._id });
  if (paidAgainst) {
    throw conflict("A payment was recorded against this due. Delete that payment in Rent History first.");
  }

  const stay = await stayOfDue(due);
  await DueCollection.deleteOne({ _id: due._id });
  if (stay) await recalcStay(stay._id);

  await notify({
    propertyId: due.propertyId,
    title: "Due deleted",
    type: "dues",
    tenantId: due.tenantId,
    message: `Due of ${due.amount} with category ${due.categoryName} for ${await userName(due.tenantId)} has been deleted.`,
  });
  return ok(c, { _id: due._id }, "Due deleted successfully");
});

/**
 * GET /get/dues — open dues (amount = what is still unpaid), newest first.
 *   ?tenantId= one guest (guest profile), ?propertyId= one property, neither = all accessible
 *   properties. ?status=all also returns settled dues. ?startDate/&endDate filter by due date.
 */
r.get("/get/dues", async (c) => {
  const q = c.req.query();
  const { page, limit, skip } = pageParams(c, 10);
  const propertyIds = q.propertyId ? [await propertyFromRequest(c)] : await accessiblePropertyIds(c.get("user"));
  const filter: Record<string, unknown> = { propertyId: { $in: propertyIds } };
  if (q.tenantId) filter.userId = toId(q.tenantId, "tenantId");

  const stays = await AssignedTenant.find(filter).lean<StayDoc[]>();
  let rows = await duesOfStays(stays, q.status === "all");
  const from = q.startDate ? new Date(q.startDate) : null;
  const to = q.endDate ? new Date(q.endDate) : null;
  if ((from && Number.isNaN(from.getTime())) || (to && Number.isNaN(to.getTime()))) throw badRequest("Invalid date range");
  if (from) rows = rows.filter((d) => d.dueDate && calendarDay(d.dueDate) >= calendarDay(from));
  if (to) rows = rows.filter((d) => d.dueDate && calendarDay(d.dueDate) <= calendarDay(to));

  const totalAmount = round(rows.reduce((s, d) => s + d.amount, 0));
  return paginated(c, rows.slice(skip, skip + limit), page, limit, rows.length, {
    page,
    totalDues: rows.length,
    totalAmount,
  });
});

/** GET /profile/get/dues/transaction?tenantId= — a guest's open dues, payments and balance summary. */
r.get("/profile/get/dues/transaction", async (c) => {
  const tenantId = toId(c.req.query("tenantId"), "tenantId");
  const propertyId = c.req.query("propertyId") ? await propertyFromRequest(c) : undefined;
  const stay = await stayOfTenant(c, tenantId, propertyId);
  if (!stay) throw notFound("No stay found for this guest");

  const ledger = await loadStayLedger(stay);
  const dues = await duesOfStays([stay]);
  const transactions = [...ledger.payments].reverse().map((p) => ({ ...p.tx, countsTowardBalance: p.counts }));
  return ok(c, {
    assignedTenantId: stay._id,
    propertyId: stay.propertyId,
    dues,
    transactions,
    summary: {
      ...cachedFields(ledger),
      rent: cycleRent(stay),
      securityAmount: stay.securityAmount ?? 0,
      cycleStart: ledger.cycleStart,
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Transactions (money received)
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** GET /transactions/active/:guestId — transactions of a stay (guestId = stay id or the tenant's user id). */
r.get("/transactions/active/:guestId", async (c) => {
  const id = toId(c.req.param("guestId"), "guestId");
  const stay = (await AssignedTenant.findById(id).lean<StayDoc>()) ?? (await stayOfTenant(c, id));
  if (!stay) throw notFound("Guest not found");
  await assertPropertyAccess(c.get("user"), stay.propertyId);

  const { page, limit, skip } = pageParams(c, 10);
  const [rentHistory, totalCount, name] = await Promise.all([
    TenantTransaction.find({ assignedTenantId: stay._id })
      .sort({ date: -1, createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("propertyId", "name")
      .populate("createdById", "name email")
      .lean(),
    TenantTransaction.countDocuments({ assignedTenantId: stay._id }),
    userName(stay.userId),
  ]);
  return c.json({
    statusCode: 200,
    success: true,
    message: "Success",
    code: 200,
    data: { name, assignedTenantId: stay._id, userId: stay.userId, rentHistory },
    currentPage: page,
    totalPages: Math.max(1, Math.ceil(totalCount / limit)),
    totalCount,
  });
});

async function loadTxWithAccess(c: Context<AppEnv>) {
  const id = toId(c.req.query("id"), "id");
  const tx = await TenantTransaction.findById(id).lean<TxLean>();
  const propertyId = c.req.query("propertyId");
  if (!tx || (propertyId && propertyId !== String(tx.propertyId))) throw notFound("Transaction not found");
  await assertPropertyAccess(c.get("user"), tx.propertyId);
  return tx;
}

/** Keeps the stay's securityAmount in step when a security-deposit transaction changes. */
async function shiftSecurity(stayId: Types.ObjectId, delta: number) {
  const stay = await AssignedTenant.findById(stayId, { securityAmount: 1 }).lean();
  if (!stay) return;
  await AssignedTenant.updateOne(
    { _id: stayId },
    { $set: { securityAmount: round(Math.max(0, (stay.securityAmount ?? 0) + delta)) } }
  );
}

r.patch("/transactions/edit", async (c) => {
  const tx = await loadTxWithAccess(c);
  const { amount } = z.object({ amount: positiveMoney("Amount") }).parse(await readJson(c));
  const updated = await TenantTransaction.findByIdAndUpdate(tx._id, { $set: { amount: round(amount) } }, { new: true }).lean();
  if (tx.type === "security") await shiftSecurity(tx.assignedTenantId, round(amount) - tx.amount);
  await recalcStay(tx.assignedTenantId);
  return ok(c, updated, "Transaction updated successfully");
});

r.delete("/transactions/delete", async (c) => {
  const tx = await loadTxWithAccess(c);
  await TenantTransaction.deleteOne({ _id: tx._id });
  if (tx.type === "security") await shiftSecurity(tx.assignedTenantId, -tx.amount);
  await recalcStay(tx.assignedTenantId);
  return ok(c, { _id: tx._id }, "Transaction deleted successfully");
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Passbook
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** GET /assigned-tenants/passbook?tenantId=&propertyId=&cursor= — charges and payments, newest first. */
r.get("/assigned-tenants/passbook", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const tenantId = toId(c.req.query("tenantId"), "tenantId");
  const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") ?? "20", 10) || 20));
  const offset = Math.max(0, parseInt(c.req.query("cursor") ?? "0", 10) || 0);

  const stays = await AssignedTenant.find({ userId: tenantId, propertyId }).lean<StayDoc[]>();
  const ledgers = [...(await loadLedgers(stays)).values()];
  const entries = passbookEntries(ledgers);
  const items = entries.slice(offset, offset + limit);
  const hasMore = offset + limit < entries.length;
  return c.json({
    statusCode: 200,
    success: true,
    message: "Success",
    code: 200,
    data: items,
    nextCursor: hasMore ? String(offset + limit) : null,
    hasMore,
    totalCount: entries.length,
    balance: round(ledgers.reduce((s, l) => s + l.balance, 0)),
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Outstanding dues report (PDF by email)
// ─────────────────────────────────────────────────────────────────────────────────────────────

r.post("/finance/reports/dues", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const actor = c.get("user");
  const from = new Date(c.req.query("startDate") ?? "");
  const to = new Date(c.req.query("endDate") ?? "");
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) throw badRequest("Select a valid date range");
  const fromDay = calendarDay(from);
  const toDay = calendarDay(to);
  if (fromDay > toDay) throw badRequest("The start date must be before the end date");
  if (!actor.email) throw badRequest("Add an email address to your account to receive statements");

  const [property, stays] = await Promise.all([
    Property.findById(propertyId, { name: 1 }).lean(),
    AssignedTenant.find({ propertyId }).lean<StayDoc[]>(),
  ]);
  const dues = (await duesOfStays(stays)).filter(
    (d) => d.dueDate && calendarDay(d.dueDate) >= fromDay && calendarDay(d.dueDate) <= toDay
  );
  if (!dues.length) throw notFound("No outstanding dues in the selected date range");

  const stayById = new Map(stays.map((s) => [String(s._id), s]));
  const [rooms, beds] = await Promise.all([
    Room.find({ _id: { $in: stays.map((s) => s.roomId) } }, { roomNumber: 1 }).lean(),
    Bed.find({ _id: { $in: stays.map((s) => s.bedId) } }, { bedNumber: 1 }).lean(),
  ]);
  const roomNo = new Map(rooms.map((x) => [String(x._id), x.roomNumber]));
  const bedNo = new Map(beds.map((x) => [String(x._id), x.bedNumber]));
  const rows = [...dues]
    .sort((a, b) => a.tenantName.localeCompare(b.tenantName) || (a.dueDate?.getTime() ?? 0) - (b.dueDate?.getTime() ?? 0))
    .map((d) => {
      const s = stayById.get(String(d.assignedTenantId));
      const location = s ? `${roomNo.get(String(s.roomId)) ?? "-"} / ${bedNo.get(String(s.bedId)) ?? "-"}` : "-";
      return {
        tenantName: d.tenantName,
        location,
        categoryName: d.categoryName,
        dueDate: d.dueDate,
        raisedOn: d.createdAt,
        amount: d.amount,
      };
    });
  const total = round(rows.reduce((s, x) => s + x.amount, 0));
  const currency = actor.currency || "INR";
  const propertyName = property?.name ?? "Property";
  const pdf = await buildDuesReportPdf({ propertyName, from: fromDay, to: toDay, currency, rows });

  const iso = (d: Date) => d.toISOString().slice(0, 10);
  await sendMail({
    to: actor.email,
    subject: `Outstanding dues - ${propertyName} (${iso(fromDay)} to ${iso(toDay)})`,
    html: emailLayout(
      "Outstanding dues statement",
      `<p>Hi ${escapeHtml(actor.name)},</p>
       <p>Attached is the statement of outstanding dues for <b>${escapeHtml(propertyName)}</b>
       with due dates from ${escapeHtml(fmtDay(fromDay))} to ${escapeHtml(fmtDay(toDay))}.</p>
       <p><b>${rows.length}</b> open due${rows.length === 1 ? "" : "s"}, total <b>${escapeHtml(fmtMoney(total, currency))}</b>.</p>`
    ),
    attachments: [
      {
        filename: `outstanding-dues-${iso(fromDay)}-to-${iso(toDay)}.pdf`,
        content: pdf,
        contentType: "application/pdf",
      },
    ],
  });
  return ok(c, { count: rows.length, total, sentTo: actor.email }, "Statement sent to your email");
});

export default r;
