import { Types, type PipelineStage } from "mongoose";
import { AssignedTenant, Room, Bed, User } from "../models";
import { accessiblePropertyIds } from "../lib/auth";
import { escapeRegex } from "../lib/http";
import { currentCycleStart, cycleDay } from "./balance";

/**
 * Shared helpers for the tenants/guests routes: joining a stay with its user, floor, room and
 * bed, shaping list rows, rent-day maths, and finding a tenant's stay the caller may open.
 */

/** Timezone used to read a calendar day out of a date the browser sent (local midnight). */
export const APP_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

/** Day of month (1-31) of a date as seen in APP_TIMEZONE. */
export function dayOfMonth(d: Date) {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: APP_TIMEZONE, day: "numeric" }).format(d));
}

/** dd-MM-yyyy in APP_TIMEZONE (for fields the frontend prints as-is). */
export function formatDay(d: Date | null | undefined) {
  if (!d) return undefined;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: APP_TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date(d));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")}-${get("month")}-${get("year")}`;
}

/** Same placeholder avatar the original backend stored for new users. */
export const avatarUrl = (name?: string | null) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name?.trim() || "Guest")}&background=0D8ABC&color=fff`;

type StayForDates = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  propertyId: Types.ObjectId;
  startDate?: Date | null;
  endDate?: Date | null;
  isActive?: boolean | null;
  rentStartDay?: number | null;
};

/** Rent day of the current cycle (dueDate) and of the next one (nextDueDate). Null for closed stays. */
export function dueDates(stay: StayForDates, now = new Date()) {
  if (!stay.isActive) return { dueDate: null, nextDueDate: null };
  const day = stay.rentStartDay || (stay.startDate ? new Date(stay.startDate).getDate() : 1);
  const current = currentCycleStart(stay, now);
  const next = cycleDay(current.getFullYear(), current.getMonth() + 1, day);
  return { dueDate: current, nextDueDate: next };
}

/** $lookup stages adding `user`, `floor`, `room`, `bed` (single objects) to each stay. */
export function stayJoins(): PipelineStage[] {
  const one = (from: string, localField: string, as: string, project: Record<string, 1>): PipelineStage[] => [
    { $lookup: { from, localField, foreignField: "_id", as, pipeline: [{ $project: project }] } },
    { $unwind: { path: `$${as}`, preserveNullAndEmptyArrays: true } },
  ];
  return [
    ...one("users", "userId", "user", { name: 1, email: 1, phoneNumber: 1, profileImgUrl: 1 }),
    ...one("floors", "floorId", "floor", { floorNumber: 1, floorName: 1 }),
    ...one("rooms", "roomId", "room", { roomNumber: 1, roomSortIndex: 1 }),
    ...one("beds", "bedId", "bed", { bedNumber: 1 }),
  ];
}

/** $match on the joined user (name / email / phone) or room number. Null when there is no search. */
export function searchStage(search?: string | null): PipelineStage | null {
  const q = search?.trim();
  if (!q) return null;
  const re = new RegExp(escapeRegex(q), "i");
  const or: Record<string, unknown>[] = [
    { "user.name": re },
    { "user.email": re },
    { "user.phoneNumber": re },
    { "room.roomNumber": re },
  ];
  const digits = q.replace(/[\s+()-]/g, "");
  if (/^\d{3,}$/.test(digits) && digits !== q) or.push({ "user.phoneNumber": new RegExp(escapeRegex(digits)) });
  return { $match: { $or: or } };
}

type JoinedStay = Record<string, unknown> &
  StayForDates & {
    user?: { name?: string; email?: string; phoneNumber?: string; profileImgUrl?: string };
    floor?: { floorNumber?: number; floorName?: string };
    room?: { roomNumber?: string };
    bed?: { bedNumber?: string };
  };

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/** One row of the active-guests table (TGuestManagement). */
export function toGuestRow(s: JoinedStay) {
  const { dueDate, nextDueDate } = dueDates(s);
  const name = s.user?.name?.trim() || "Unknown guest";
  return {
    _id: s._id,
    userId: s.userId,
    propertyId: s.propertyId,
    floorId: s.floorId,
    roomId: s.roomId,
    bedId: s.bedId,
    username: name,
    name,
    email: s.user?.email ?? "",
    phoneNumber: s.user?.phoneNumber ?? "",
    profileImgUrl: s.user?.profileImgUrl || avatarUrl(name),
    floorNumber: s.floor?.floorNumber ?? null,
    floorName: s.floor?.floorName ?? "",
    roomNumber: s.room?.roomNumber ?? "",
    bedNumber: s.bed?.bedNumber ?? "",
    isActive: Boolean(s.isActive),
    startDate: s.startDate ?? null,
    joinData: s.startDate ?? null,
    endDate: s.endDate ?? null,
    totalAmount: num(s.totalAmount),
    paidAmount: num(s.paidAmount),
    pendingAmount: num(s.pendingAmount),
    securityAmount: num(s.securityAmount),
    discountAmount: num(s.discountAmount),
    discountNote: (s.discountNote as string) ?? "",
    refundAmount: num(s.refundAmount),
    adjustedFromSecurity: num(s.adjustedFromSecurity),
    carryForward: num(s.carryForward),
    totalDue: num(s.totalDue),
    paymentStatus: (s.paymentStatus as string) || "Pending",
    paymentMethod: (s.paymentMethod as string) || "Cash",
    lastPaidOn: s.lastPaidOn ?? null,
    rentCycle: (s.rentCycle as string) || "monthly",
    rentStartDay: s.rentStartDay ?? null,
    dueDate,
    nextDueDate,
    closedBy: s.closedBy ?? null,
    createdAt: s.createdAt ?? null,
    updatedAt: s.updatedAt ?? null,
  };
}

/** One card of the "All Guests" tab (TAllGuest), past stays included. */
export function toAllGuestRow(s: JoinedStay) {
  const row = toGuestRow(s);
  return {
    _id: row._id,
    userId: row.userId,
    name: row.name,
    email: row.email,
    phoneNumber: row.phoneNumber,
    profileImgUrl: row.profileImgUrl,
    floorNumber: row.floorNumber,
    roomNumber: row.roomNumber,
    bedNumber: row.bedNumber,
    isActive: row.isActive,
    dateOfJoining: row.startDate,
    endDate: row.endDate,
    totalDue: row.totalDue,
    securityAmount: row.securityAmount,
    refundAmount: row.refundAmount,
    adjustedFromSecurity: row.adjustedFromSecurity,
    paymentStatus: row.paymentStatus,
  };
}

/** Loads one stay with its joins, shaped as a guest row. */
export async function guestRowById(stayId: Types.ObjectId) {
  const [s] = await AssignedTenant.aggregate<JoinedStay>([{ $match: { _id: stayId } }, ...stayJoins()]);
  return s ? toGuestRow(s) : null;
}

/**
 * The stay of tenant `userId` that the caller can see: the active one first, else the most
 * recent past one, limited to properties the caller can open (optionally one property).
 */
export async function accessibleStayOfUser(
  caller: Parameters<typeof accessiblePropertyIds>[0],
  userId: Types.ObjectId,
  opts: { propertyId?: Types.ObjectId; activeOnly?: boolean } = {}
) {
  const pids = await accessiblePropertyIds(caller);
  const allowed = opts.propertyId ? pids.filter((p) => p.equals(opts.propertyId!)) : pids;
  if (!allowed.length) return null;
  return AssignedTenant.findOne({
    userId,
    propertyId: { $in: allowed },
    ...(opts.activeOnly ? { isActive: true } : {}),
  })
    .sort({ isActive: -1, startDate: -1, _id: -1 })
    .lean();
}

/** Marks a bed free (unless another active stay still points at it) and refreshes the room's availableBeds. */
export async function releaseBed(bedId: Types.ObjectId, roomId: Types.ObjectId) {
  const stillUsed = await AssignedTenant.exists({ bedId, isActive: true });
  if (!stillUsed) await Bed.updateOne({ _id: bedId }, { $set: { rentStatus: "available" } });
  const available = await Bed.countDocuments({ roomId, rentStatus: "available" });
  await Room.updateOne({ _id: roomId }, { $set: { availableBeds: available } });
}

/** isOccupied=false once the tenant has no active stay left anywhere. */
export async function refreshOccupied(userId: Types.ObjectId) {
  const active = await AssignedTenant.exists({ userId, isActive: true });
  await User.updateOne({ _id: userId }, { $set: { isOccupied: Boolean(active) } });
}
