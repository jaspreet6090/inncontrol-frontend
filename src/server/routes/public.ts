import { Hono, type Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { AssignedTenant, Bed, Floor, MessMenu, Property, Room, User } from "../models";
import type { AppEnv } from "../lib/auth";
import { badRequest, notFound, toId } from "../lib/http";
import { loadStayLedger, todayDay } from "../services/balance";
import { entriesSince, passbookEntries } from "../services/ledger-views";

/**
 * Public pages opened from the QR code on a bed (no login). They return only what those pages
 * show: no other tenants, no amounts beyond the tenant's own passbook, no documents.
 *
 * These pages read fields at the top level of the response body (not under `data`), so the
 * payload is spread next to the usual envelope and also kept in `data`.
 */
const r = new Hono<AppEnv>();

function publicOk<T extends Record<string, unknown>>(c: Context, payload: T, status: ContentfulStatusCode = 200) {
  return c.json({ statusCode: status, success: true, message: "Success", code: status, data: payload, ...payload }, status);
}

/** "919876543210" → "********3210": same length, so the page can mask it and check the last 4 digits. */
const maskPhone = (p?: string | null) => (p ? `${"*".repeat(Math.max(0, p.length - 4))}${p.slice(-4)}` : "");

/** GET /public/assigned-bed?bedId= — who stays in this bed (TPublicBedInfo). */
r.get("/public/assigned-bed", async (c) => {
  const bedId = toId(c.req.query("bedId"), "bedId");
  const bed = await Bed.findById(bedId, { bedNumber: 1, rentStatus: 1, roomId: 1, floorId: 1 }).lean();
  if (!bed) throw notFound("Bed not found");
  const stay = await AssignedTenant.findOne({ bedId, isActive: true }).sort({ startDate: -1 }).lean();
  if (!stay) throw notFound("No guest is staying in this bed");

  const [tenant, room, floor, property] = await Promise.all([
    User.findById(stay.userId, { name: 1, phoneNumber: 1, profileImgUrl: 1 }).lean(),
    Room.findById(bed.roomId, { roomNumber: 1, rentType: 1 }).lean(),
    Floor.findById(stay.floorId ?? bed.floorId, { floorName: 1, floorNumber: 1 }).lean(),
    Property.findById(stay.propertyId, { name: 1 }).lean(),
  ]);
  if (!tenant) throw notFound("No guest is staying in this bed");

  return publicOk(c, {
    tenant: {
      _id: tenant._id,
      name: tenant.name,
      phoneNumber: maskPhone(tenant.phoneNumber),
      profileImgUrl: tenant.profileImgUrl ?? "",
    },
    bed: { _id: bed._id, bedNumber: bed.bedNumber, rentStatus: bed.rentStatus },
    room: room ? { _id: room._id, roomNumber: room.roomNumber, rentType: room.rentType } : null,
    floor: floor ? { _id: floor._id, floorName: floor.floorName || `Floor ${floor.floorNumber}` } : null,
    property: property ? { _id: property._id, name: property.name } : null,
    rentStatus: stay.paymentStatus,
    joinDate: stay.startDate,
  });
});

/** GET /public/passbook?tenantId=&propertyId= — the tenant's last three months of charges and payments. */
r.get("/public/passbook", async (c) => {
  const tenantId = toId(c.req.query("tenantId"), "tenantId");
  const propertyId = toId(c.req.query("propertyId"), "propertyId");
  // Only for someone currently staying in this property.
  const stay = await AssignedTenant.findOne({ userId: tenantId, propertyId, isActive: true }).lean();
  if (!stay) throw notFound("No passbook found");

  const ledger = await loadStayLedger(stay);
  const today = todayDay();
  const since = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 3, today.getUTCDate()));
  const entries = entriesSince(passbookEntries([ledger]), since).map((e) => ({
    date: e.date,
    type: e.type,
    method: e.method,
    amount: e.amount,
    note: e.note,
  }));
  return publicOk(c, { entries });
});

/** GET /public?propertyId= — the property's mess menu. */
r.get("/public", async (c) => {
  const raw = c.req.query("propertyId");
  if (!raw) throw badRequest("propertyId is required");
  const propertyId = toId(raw, "propertyId");
  const property = await Property.findById(propertyId, { name: 1, location: 1, city: 1 }).lean();
  if (!property) throw notFound("Property not found");
  const menu = await MessMenu.findOne({ propertyId: String(propertyId) }, { weeklyMenu: 1, pricing: 1, propertyId: 1, updatedAt: 1 })
    .sort({ updatedAt: -1 })
    .lean();
  return publicOk(c, {
    property: { _id: property._id, name: property.name, location: property.location || property.city || "" },
    menu: menu ?? null,
  });
});

export default r;
