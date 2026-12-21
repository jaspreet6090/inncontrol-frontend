/**
 * CRM (leads + announcements + stats), mess menu, in-app notifications, and wardens
 * (staff accounts with per-property permissions).
 */
import { Hono, type Context } from "hono";
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { z } from "zod";
import {
  Announcement,
  AssignedTenant,
  Lead,
  MessMenu,
  Notification,
  Property,
  User,
  type UserDoc,
} from "../models";
import {
  accessiblePropertyIds,
  assertPropertyAccess,
  propertyFromRequest,
  requireAdmin,
  type AppEnv,
} from "../lib/auth";
import { badRequest, conflict, created, notFound, ok, pageParams, readJson, toId } from "../lib/http";
import { mapToPermissions } from "../lib/serialize";
import {
  emailAnnouncement,
  recipientDirectory,
  recipientsFor,
  resolveRecipientUserIds,
} from "../services/crm-announcements";
import {
  avatarUrl,
  isAssigned,
  loadWarden,
  sendWardenWelcome,
  serializeWarden,
  WARDEN_FIELDS,
  wardensOf,
} from "../services/crm-wardens";

const r = new Hono<AppEnv>();

/* ------------------------------------------------------------------ helpers */

/**
 * Several hooks in this module read fields at the top level of the response body
 * (e.g. `res.leads`, `res.weeklyMenu`), so the payload is returned both in `data`
 * (the standard envelope) and spread at the top level.
 */
function okFlat<T extends Record<string, unknown>>(c: Context, payload: T, message = "Success", status: 200 | 201 = 200) {
  return c.json({ statusCode: status, success: true, message, code: status, data: payload, ...payload }, status);
}

function limitParam(c: Context, fallback: number, max = 50) {
  const n = parseInt(c.req.query("limit") ?? "", 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback;
}

/** Newest-first cursor pagination on _id. Returns the page and the cursor for the next one (if any). */
function cursorFilter(c: Context) {
  const cursor = c.req.query("cursor");
  return cursor ? { _id: { $lt: toId(cursor, "cursor") } } : {};
}
function cursorPage<T extends { _id: unknown }>(rows: T[], limit: number) {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  return { items, nextCursor: hasMore ? String(items[items.length - 1]._id) : null };
}

const isDuplicateKey = (err: unknown): err is { code: number; keyValue?: Record<string, unknown>; keyPattern?: Record<string, unknown> } =>
  (err as { code?: number })?.code === 11000;

/* ------------------------------------------------------------------ leads (CRM customers) */

const leadFields = {
  name: z.string().trim().min(2, "Name is required").max(50, "Name must be at most 50 characters"),
  phoneNumber: z.coerce
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone number must be 10 digits"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  dob: z.coerce
    .date({ errorMap: () => ({ message: "Enter a valid date of birth" }) })
    .refine((d) => d.getTime() <= Date.now(), "Date of birth cannot be in the future"),
  note: z.string().trim().max(300, "Note must be at most 300 characters"),
};
const createLeadSchema = z.object({ ...leadFields, note: leadFields.note.optional().default("") });
const updateLeadSchema = z.object(leadFields).partial();

/** Friendly duplicate check inside the property, before the database's own unique indexes. */
async function assertLeadUnique(
  propertyId: Types.ObjectId,
  data: { phoneNumber?: string; email?: string },
  exceptId?: Types.ObjectId
) {
  const or = [
    ...(data.phoneNumber ? [{ phoneNumber: data.phoneNumber }] : []),
    ...(data.email ? [{ email: data.email }] : []),
  ];
  if (!or.length) return;
  const dup = await Lead.findOne(
    { propertyId, $or: or, ...(exceptId ? { _id: { $ne: exceptId } } : {}) },
    { phoneNumber: 1, email: 1 }
  ).lean();
  if (!dup) return;
  if (data.phoneNumber && dup.phoneNumber === data.phoneNumber)
    throw conflict("A customer with this phone number already exists in this property");
  throw conflict("A customer with this email already exists in this property");
}

/** The original database has globally unique indexes on leads.phoneNumber and leads.email. */
function rethrowLeadDuplicate(err: unknown): never {
  if (isDuplicateKey(err)) {
    const key = Object.keys(err.keyValue ?? err.keyPattern ?? {})[0];
    throw conflict(
      key === "email"
        ? "This email is already used by another customer record"
        : "This phone number is already used by another customer record"
    );
  }
  throw err;
}

r.get("/lead", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const limit = limitParam(c, 9);
  const rows = await Lead.find({ propertyId, ...cursorFilter(c) })
    .sort({ _id: -1 })
    .limit(limit + 1)
    .lean();
  const { items, nextCursor } = cursorPage(rows, limit);
  return okFlat(c, { leads: items, ...(nextCursor ? { nextCursor } : {}) });
});

r.post("/lead", async (c) => {
  const body = await readJson(c);
  const propertyId = await propertyFromRequest(c, body);
  const data = createLeadSchema.parse(body);
  await assertLeadUnique(propertyId, data);
  try {
    const lead = await Lead.create({ ...data, propertyId, createdBy: c.get("user")._id });
    return created(c, lead.toObject(), "Customer added successfully");
  } catch (err) {
    rethrowLeadDuplicate(err);
  }
});

r.put("/lead/:id", async (c) => {
  const id = toId(c.req.param("id"), "lead id");
  const lead = await Lead.findById(id).lean();
  if (!lead) throw notFound("Customer not found");
  const propertyId = await assertPropertyAccess(c.get("user"), lead.propertyId);

  const data = updateLeadSchema.parse(await readJson(c));
  const changes = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  if (!Object.keys(changes).length) throw badRequest("Nothing to update");
  await assertLeadUnique(propertyId, data, id);
  try {
    const updated = await Lead.findByIdAndUpdate(id, { $set: changes }, { new: true, runValidators: true }).lean();
    return ok(c, updated, "Customer updated successfully");
  } catch (err) {
    rethrowLeadDuplicate(err);
  }
});

r.delete("/lead/:id", async (c) => {
  const id = toId(c.req.param("id"), "lead id");
  const lead = await Lead.findById(id, { propertyId: 1 }).lean();
  if (!lead) throw notFound("Customer not found");
  await assertPropertyAccess(c.get("user"), lead.propertyId);
  await Lead.deleteOne({ _id: id });
  return ok(c, { _id: String(id) }, "Customer deleted successfully");
});

r.get("/crm/stats", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const [announcementCount, leadCount, activeTenantCount] = await Promise.all([
    Announcement.countDocuments({ propertyId }),
    Lead.countDocuments({ propertyId }),
    AssignedTenant.countDocuments({ propertyId, isActive: true }),
  ]);
  return okFlat(c, { propertyId: String(propertyId), announcementCount, leadCount, activeTenantCount });
});

/* ------------------------------------------------------------------ announcements */

/** Channels this backend can deliver. Anything else is stored but reported as not sent. */
const DELIVERABLE_CHANNELS = new Set(["email"]);
const CHANNEL_LABELS: Record<string, string> = { sms: "SMS", whatsapp: "WhatsApp", "in-app": "In-app", push: "Push" };

const sendAnnouncementSchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters").max(200, "Title must be at most 200 characters"),
  message: z
    .string()
    .trim()
    .min(20, "Message must be at least 20 characters")
    .max(5000, "Message must be at most 5000 characters"),
  recipientType: z.enum(["all", "selected"]).default("selected"),
  recipientIds: z.array(z.string()).max(5000).default([]),
  channels: z
    .array(z.string().trim().toLowerCase().min(1).max(30))
    .max(10)
    .optional()
    .transform((list) => [...new Set(list?.length ? list : ["email"])]),
  expiresAt: z.coerce.date().optional(),
});

r.get("/announcements", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const { page, limit, skip } = pageParams(c, 10);
  const [rows, total] = await Promise.all([
    Announcement.find({ propertyId }).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Announcement.countDocuments({ propertyId }),
  ]);
  const directory = await recipientDirectory(rows.flatMap((a) => a.recipients ?? []));
  const announcements = rows.map((a) => ({
    ...a,
    channels: a.channels ?? [],
    attachments: a.attachments ?? [],
    recipients: recipientsFor(a.recipients ?? [], directory),
  }));
  return okFlat(c, { total, page, limit, hasNextPage: skip + rows.length < total, announcements });
});

r.post("/announcements/send", async (c) => {
  const body = await readJson(c);
  const propertyId = await propertyFromRequest(c, body);
  const input = sendAnnouncementSchema.parse(body);

  const userIds = await resolveRecipientUserIds(propertyId, input.recipientType, input.recipientIds);
  if (!userIds.length) {
    throw badRequest(
      input.recipientType === "all"
        ? "This property has no active tenants to send to"
        : "None of the selected recipients are tenants of this property"
    );
  }

  const [users, property] = await Promise.all([
    User.find({ _id: { $in: userIds } }, { name: 1, email: 1 }).lean(),
    Property.findById(propertyId, { name: 1 }).lean(),
  ]);

  const announcement = await Announcement.create({
    title: input.title,
    message: input.message,
    propertyId,
    recipients: userIds,
    channels: input.channels,
    attachments: [],
    expiresAt: input.expiresAt,
    createdBy: c.get("user")._id,
  });

  const notes: string[] = [];
  let email: { sent: number; failed: number; noEmail: number } | null = null;
  if (input.channels.includes("email")) {
    email = await emailAnnouncement({
      recipients: users,
      title: input.title,
      message: input.message,
      propertyName: property?.name ?? "Your property",
    });
    notes.push(`Emailed ${email.sent} of ${users.length} recipient${users.length === 1 ? "" : "s"}.`);
    if (email.noEmail) notes.push(`${email.noEmail} ha${email.noEmail === 1 ? "s" : "ve"} no email address.`);
    if (email.failed) notes.push(`${email.failed} email${email.failed === 1 ? "" : "s"} could not be sent.`);
    if (!process.env.RESEND_API_KEY) notes.push("(Email is not configured: messages were logged on the server.)");
  }
  const notSent = input.channels.filter((ch) => !DELIVERABLE_CHANNELS.has(ch));
  if (notSent.length) {
    notes.push(`Not sent via ${notSent.map((ch) => CHANNEL_LABELS[ch] ?? ch).join(", ")}: this channel is not available yet.`);
  }

  const directory = new Map(users.map((u) => [String(u._id), { _id: String(u._id), name: u.name ?? "", email: u.email ?? "" }]));
  return created(
    c,
    {
      ...announcement.toObject(),
      recipients: recipientsFor(userIds, directory),
      delivery: { email, notSent },
    },
    `Announcement saved. ${notes.join(" ")}`.trim()
  );
});

/* ------------------------------------------------------------------ mess menu */

const text = (max: number) => z.string().max(max).optional().default("");
const mealOption = z
  .object({
    food: text(500),
    preferences: z.array(z.string().trim().max(100)).max(30).optional().default([]),
  })
  .optional();
const meal = z
  .object({
    time: text(50),
    options: z.object({ veg: mealOption, nonVeg: mealOption }).optional().default({}),
  })
  .optional();
const day = z.object({ breakfast: meal, lunch: meal, dinner: meal, notes: text(1000) });
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;
const weeklyMenuSchema = z.object(Object.fromEntries(DAYS.map((d) => [d, day.optional()])) as Record<
  (typeof DAYS)[number],
  z.ZodOptional<typeof day>
>);
const setMenuSchema = z.object({ weeklyMenu: weeklyMenuSchema });

// Prices arrive as strings from number inputs; "" means 0.
const price = z.preprocess(
  (v) => (v === "" || v === null ? 0 : typeof v === "string" ? Number(v) : v),
  z.number({ invalid_type_error: "Price must be a number" }).finite().min(0, "Price cannot be negative").max(10_000_000)
);
const plan = z.object({ monthly: price.optional(), yearly: price.optional() }).partial();
const pricingSchema = z.object({ veg: plan.optional(), nonVeg: plan.optional(), jain: plan.optional() });

const menuFor = (propertyId: Types.ObjectId) =>
  MessMenu.findOne({ propertyId: String(propertyId) }).sort({ updatedAt: -1 }).lean();

r.get("/mess-menus", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const menu = await menuFor(propertyId);
  if (!menu) throw notFound("No mess menu has been created for this property yet");
  return okFlat(c, menu);
});

/** Creates or updates the property's weekly menu. Days that are sent replace the stored day. */
r.post("/mess-menus", async (c) => {
  const body = await readJson(c);
  const propertyId = await propertyFromRequest(c, body);
  const { weeklyMenu } = setMenuSchema.parse(body);
  const days = Object.entries(weeklyMenu).filter(([, v]) => v !== undefined);

  const existing = await menuFor(propertyId);
  if (existing) {
    const set = Object.fromEntries(days.map(([d, v]) => [`weeklyMenu.${d}`, v]));
    const menu = days.length
      ? await MessMenu.findByIdAndUpdate(existing._id, { $set: set }, { new: true }).lean()
      : existing;
    return okFlat(c, menu!, "Mess menu updated successfully");
  }
  const menu = await MessMenu.create({ propertyId: String(propertyId), weeklyMenu: Object.fromEntries(days) });
  return okFlat(c, menu.toObject(), "Mess menu created successfully", 201);
});

r.put("/mess-menus/:id/pricing", async (c) => {
  const id = toId(c.req.param("id"), "menu id");
  const menu = await MessMenu.findById(id, { propertyId: 1 }).lean();
  if (!menu) throw notFound("Mess menu not found");
  await assertPropertyAccess(c.get("user"), menu.propertyId);

  const pricing = pricingSchema.parse(await readJson(c));
  const set: Record<string, number> = {};
  for (const [option, plans] of Object.entries(pricing)) {
    for (const [period, amount] of Object.entries(plans ?? {})) {
      if (typeof amount === "number") set[`pricing.${option}.${period}`] = amount;
    }
  }
  if (!Object.keys(set).length) throw badRequest("No prices to update");
  const updated = await MessMenu.findByIdAndUpdate(id, { $set: set }, { new: true }).lean();
  return okFlat(c, updated!, "Pricing updated successfully");
});

/* ------------------------------------------------------------------ notifications */

r.get("/get/notifications", async (c) => {
  const propertyId = await propertyFromRequest(c);
  const limit = limitParam(c, 10);
  const [rows, unreadCount] = await Promise.all([
    Notification.find({ propertyId, ...cursorFilter(c) })
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean(),
    Notification.countDocuments({ propertyId, read: false }),
  ]);
  const { items, nextCursor } = cursorPage(rows, limit);
  return c.json({
    statusCode: 200,
    success: true,
    message: "Success",
    code: 200,
    data: items,
    ...(nextCursor ? { cursor: nextCursor } : {}),
    unreadCount,
  });
});

r.patch("/update/notifications/:id/read", async (c) => {
  const id = toId(c.req.param("id"), "notification id");
  const notification = await Notification.findById(id, { propertyId: 1 }).lean();
  if (!notification) throw notFound("Notification not found");
  await assertPropertyAccess(c.get("user"), notification.propertyId);
  const updated = await Notification.findByIdAndUpdate(id, { $set: { read: true } }, { new: true }).lean();
  return ok(c, updated, "Notification marked as read");
});

/* ------------------------------------------------------------------ wardens (staff) */

const objectId = (field: string) => z.string({ required_error: `${field} is required` }).transform((v) => toId(v, field));

const createWardenSchema = z.object({
  propertyId: objectId("propertyId"),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phoneNumber: z
    .string()
    .transform((v) => v.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\+?\d{10,15}$/, "Enter a valid phone number")),
  password: z.string().min(6, "Password must be at least 6 characters").max(128).optional().or(z.literal("")),
});

const ACTIONS = ["read", "write", "update", "delete"] as const;
const permKey = z.string().regex(/^[a-zA-Z][\w-]{0,49}$/, "Invalid permission name");
const modulePermissions = z
  .record(permKey, z.record(permKey, z.array(z.enum(ACTIONS)).max(ACTIONS.length)))
  .refine((m) => Object.keys(m).length <= 50, "Too many modules");
const assignPermissionsSchema = z.object({
  userId: objectId("userId"),
  propertyId: objectId("propertyId"),
  permissions: z.record(z.string(), modulePermissions),
});

const removePropertySchema = z.object({ wardenId: objectId("wardenId"), propertyId: objectId("propertyId") });

r.post("/auth/warden/create", requireAdmin, async (c) => {
  const admin = c.get("user");
  const input = createWardenSchema.parse(await readJson(c));
  const propertyId = await assertPropertyAccess(admin, input.propertyId);
  const visible = await accessiblePropertyIds(admin);

  const existing = await User.findOne({ email: input.email }, { role: 1, propertyIds: 1, propertyPermissions: 1 }).lean();
  if (existing) {
    if (existing.role !== "warden") throw conflict("This email is already registered to another account");
    if (isAssigned(existing, propertyId)) {
      const warden = await loadWarden(existing._id);
      return ok(c, serializeWarden(warden!, visible), "This warden already has access to this property");
    }
    // An existing warden (possibly working for another owner): give access to this property only.
    // Their name, phone number and password are left unchanged.
    await User.updateOne({ _id: existing._id }, { $addToSet: { propertyIds: propertyId } });
    const warden = await loadWarden(existing._id);
    await sendWardenWelcome({ to: input.email, name: warden!.name, propertyId, hasPassword: true });
    return ok(
      c,
      serializeWarden(warden!, visible),
      "This email already belongs to a warden. They now have access to this property (their name and password were not changed)."
    );
  }

  if (await User.exists({ phoneNumber: input.phoneNumber }))
    throw conflict("This phone number is already registered to another account");

  const password = input.password ? await bcrypt.hash(input.password, 10) : undefined;
  let wardenId: Types.ObjectId;
  try {
    const doc = await User.create({
      name: input.name,
      email: input.email,
      phoneNumber: input.phoneNumber,
      ...(password ? { password } : {}),
      role: "warden",
      status: "active",
      currency: admin.currency ?? "INR",
      profileImgUrl: avatarUrl(input.name),
      propertyId: null,
      propertyIds: [propertyId],
      propertyPermissions: [],
    });
    wardenId = doc._id;
  } catch (err) {
    if (isDuplicateKey(err)) {
      const key = Object.keys(err.keyValue ?? err.keyPattern ?? {})[0];
      throw conflict(`This ${key === "phoneNumber" ? "phone number" : key ?? "value"} is already registered to another account`);
    }
    throw err;
  }
  await sendWardenWelcome({ to: input.email, name: input.name, propertyId, hasPassword: Boolean(password) });
  const warden = await loadWarden(wardenId);
  return created(c, serializeWarden(warden!, visible), "Warden created successfully");
});

/** Every warden working on any of the owner's properties. */
r.get("/auth/wardens", requireAdmin, async (c) => {
  const visible = await accessiblePropertyIds(c.get("user"));
  const limit = limitParam(c, 20);
  const rows = await User.find({ ...wardensOf(visible), ...cursorFilter(c) }, WARDEN_FIELDS)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .lean<UserDoc[]>();
  const { items, nextCursor } = cursorPage(rows, limit);
  return c.json({
    statusCode: 200,
    success: true,
    message: "Success",
    code: 200,
    data: items.map((w) => serializeWarden(w, visible)),
    nextCursor,
  });
});

/** Wardens assigned to one property. */
r.get("/auth/wardens/property", requireAdmin, async (c) => {
  const admin = c.get("user");
  const propertyId = await propertyFromRequest(c);
  const visible = await accessiblePropertyIds(admin);
  const limit = limitParam(c, 20);
  const rows = await User.find({ ...wardensOf([propertyId]), ...cursorFilter(c) }, WARDEN_FIELDS)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .lean<UserDoc[]>();
  const { items, nextCursor } = cursorPage(rows, limit);
  return c.json({
    statusCode: 200,
    success: true,
    message: "Success",
    code: 200,
    data: items.map((w) => serializeWarden(w, visible)),
    nextCursor,
  });
});

/** Takes a property away from a warden (their account stays, with any other properties). */
r.post("/auth/warden/remove-property", requireAdmin, async (c) => {
  const admin = c.get("user");
  const { wardenId, propertyId: rawPid } = removePropertySchema.parse(await readJson(c));
  const propertyId = await assertPropertyAccess(admin, rawPid);

  const warden = await User.findOne({ _id: wardenId, role: "warden" }, { propertyIds: 1, propertyPermissions: 1 }).lean();
  if (!warden || !isAssigned(warden, propertyId)) throw notFound("This warden is not assigned to this property");

  await User.updateOne(
    { _id: wardenId },
    { $pull: { propertyIds: propertyId, propertyPermissions: { propertyId } } }
  );
  await User.updateOne({ _id: wardenId, propertyId }, { $set: { propertyId: null } });

  const updated = await loadWarden(wardenId);
  return ok(c, serializeWarden(updated!, await accessiblePropertyIds(admin)), "Warden removed from this property");
});

r.post("/auth/warden/assign-property-permissions", requireAdmin, async (c) => {
  const admin = c.get("user");
  const input = assignPermissionsSchema.parse(await readJson(c));
  const propertyId = await assertPropertyAccess(admin, input.propertyId);

  const map = input.permissions[String(propertyId)];
  if (!map) throw badRequest("permissions must contain an entry for this property");
  // Drop sub-modules with no actions left, and repeated actions.
  const cleaned = Object.fromEntries(
    Object.entries(map)
      .map(([module, subs]) => [
        module,
        Object.fromEntries(
          Object.entries(subs)
            .map(([sub, actions]) => [sub, [...new Set(actions)]] as const)
            .filter(([, actions]) => actions.length > 0)
        ),
      ])
      .filter(([, subs]) => Object.keys(subs).length > 0)
  ) as Record<string, Record<string, string[]>>;
  const permissions = mapToPermissions(cleaned);

  const warden = await User.findOne({ _id: input.userId, role: "warden" }, { propertyIds: 1, propertyPermissions: 1 }).lean();
  if (!warden || !isAssigned(warden, propertyId)) throw notFound("This warden is not assigned to this property");

  const res = await User.updateOne(
    { _id: input.userId, "propertyPermissions.propertyId": propertyId },
    { $set: { "propertyPermissions.$.permissions": permissions }, $addToSet: { propertyIds: propertyId } }
  );
  if (!res.matchedCount) {
    await User.updateOne(
      { _id: input.userId },
      { $push: { propertyPermissions: { propertyId, permissions } }, $addToSet: { propertyIds: propertyId } }
    );
  }

  const updated = await loadWarden(input.userId);
  return ok(c, serializeWarden(updated!, await accessiblePropertyIds(admin)), "Permissions updated successfully");
});

export default r;
