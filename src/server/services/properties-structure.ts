import { Types } from "mongoose";
import { AssignedTenant, Bed, Floor, Room, User } from "../models";
import { badRequest, conflict, isId } from "../lib/http";

/** Floor names used when a property is created with N floors (floorNumber = index + 1, as in the original data). */
export const DEFAULT_FLOOR_NAMES = [
  "Ground Floor",
  "First Floor",
  "Second Floor",
  "Third Floor",
  "Fourth Floor",
  "Fifth Floor",
  "Sixth Floor",
  "Seventh Floor",
  "Eighth Floor",
  "Ninth Floor",
];

export const MAX_FLOORS = 10;
export const MAX_BEDS_PER_ROOM = 20;

export type BedCounts = { total: number; occupied: number; available: number };

/** Live bed counts per room (beds collection is the source of truth for occupancy). */
export async function bedCountsByRoom(roomIds: Types.ObjectId[]): Promise<Map<string, BedCounts>> {
  const map = new Map<string, BedCounts>();
  if (!roomIds.length) return map;
  const rows = await Bed.aggregate<{ _id: Types.ObjectId; total: number; occupied: number }>([
    { $match: { roomId: { $in: roomIds } } },
    {
      $group: {
        _id: "$roomId",
        total: { $sum: 1 },
        occupied: { $sum: { $cond: [{ $eq: ["$rentStatus", "occupied"] }, 1, 0] } },
      },
    },
  ]);
  for (const r of rows) map.set(String(r._id), { total: r.total, occupied: r.occupied, available: r.total - r.occupied });
  return map;
}

/** Number at the end of a bed name ("Bed12" -> 12); NaN when there is none. */
export const bedNo = (name: string) => {
  const m = /(\d+)\s*$/.exec(name ?? "");
  return m ? Number(m[1]) : NaN;
};

/** Natural order for bed names: Bed1, Bed2, ..., Bed10. */
export function compareBeds(a: { bedNumber: string }, b: { bedNumber: string }) {
  const na = bedNo(a.bedNumber);
  const nb = bedNo(b.bedNumber);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
  return String(a.bedNumber).localeCompare(String(b.bedNumber), undefined, { numeric: true });
}

/** Natural order for room numbers ("01" < "2" < "10"). */
export const compareRoomNumbers = (a: string, b: string) =>
  String(a).localeCompare(String(b), undefined, { numeric: true });

/**
 * Rent fields for a room. The original data always keeps both values consistent:
 * privateRoomRent = sharedRentPerBed × totalBeds.
 */
export function roomRents(
  rentType: "shared" | "private",
  totalBeds: number,
  sharedRentPerBed?: number,
  privateRoomRent?: number
) {
  if (rentType === "shared") {
    if (sharedRentPerBed === undefined) throw badRequest("sharedRentPerBed is required for a shared room");
    return { sharedRentPerBed, privateRoomRent: round2(sharedRentPerBed * totalBeds) };
  }
  if (privateRoomRent === undefined) throw badRequest("privateRoomRent is required for a private room");
  return { privateRoomRent, sharedRentPerBed: round2(privateRoomRent / Math.max(1, totalBeds)) };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Amenities come from the UI as amenity ObjectId strings; keep ids as ObjectIds (old data) and anything else as names. */
export function normaliseAmenities(list: string[] | undefined) {
  if (!list) return undefined;
  const seen = new Set<string>();
  const out: (Types.ObjectId | string)[] = [];
  for (const raw of list) {
    const v = String(raw).trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    out.push(isId(v) ? new Types.ObjectId(v) : v);
  }
  return out;
}

/** Creates `count` beds in a room, filling the smallest unused BedN numbers first. */
export async function addBeds(
  room: { _id: Types.ObjectId; floorId: Types.ObjectId },
  count: number,
  existingNames: string[] = []
) {
  if (count <= 0) return [];
  const used = new Set(existingNames.map(bedNo).filter((n) => !Number.isNaN(n)));
  const docs: { floorId: Types.ObjectId; roomId: Types.ObjectId; bedNumber: string; rentStatus: "available" }[] = [];
  for (let n = 1; docs.length < count; n++) {
    if (used.has(n)) continue;
    docs.push({ floorId: room.floorId, roomId: room._id, bedNumber: `Bed${n}`, rentStatus: "available" });
  }
  const created = await Bed.insertMany(docs);
  return created.map((b) => b.toObject());
}

/**
 * Changes the number of beds in a room. Adds beds, or removes only free beds (highest numbers first);
 * refuses when that would remove an occupied bed. Returns the new bed counts.
 */
export async function resizeRoomBeds(room: { _id: Types.ObjectId; floorId: Types.ObjectId }, totalBeds: number) {
  const beds = await Bed.find({ roomId: room._id }, { bedNumber: 1, rentStatus: 1 }).lean();
  const current = beds.length;
  if (totalBeds > current) {
    await addBeds(room, totalBeds - current, beds.map((b) => b.bedNumber));
  } else if (totalBeds < current) {
    const toRemove = current - totalBeds;
    // A bed with an active stay is never removed, even if its status flag is stale.
    const activeBedIds = new Set(
      (await AssignedTenant.find({ roomId: room._id, isActive: true }, { bedId: 1 }).lean()).map((a) => String(a.bedId))
    );
    const free = beds
      .filter((b) => b.rentStatus !== "occupied" && !activeBedIds.has(String(b._id)))
      .sort(compareBeds)
      .reverse();
    if (free.length < toRemove) {
      const occupied = current - free.length;
      throw conflict(
        `Cannot reduce this room to ${totalBeds} bed(s): ${occupied} bed(s) are occupied. Free a bed first or keep at least ${occupied} bed(s).`
      );
    }
    await Bed.deleteMany({ _id: { $in: free.slice(0, toRemove).map((b) => b._id) } });
  }
  const occupied = await Bed.countDocuments({ roomId: room._id, rentStatus: "occupied" });
  return { totalBeds, availableBeds: Math.max(0, totalBeds - occupied) };
}

/** Recounts a floor's rooms into the cached floor.totalRooms. */
export async function syncFloorRoomCount(floorId: Types.ObjectId) {
  const n = await Room.countDocuments({ floorId });
  await Floor.updateOne({ _id: floorId }, { $set: { totalRooms: n } });
  return n;
}

/** Links a newly created property to its owner (propertyIds, and propertyId when the user has none yet). */
export async function linkPropertyToOwner(userId: Types.ObjectId, propertyId: Types.ObjectId) {
  await User.updateOne({ _id: userId }, { $addToSet: { propertyIds: propertyId } });
  // Some old accounts carry a null entry in propertyIds; clean it up while we are here.
  await User.updateOne({ _id: userId, propertyIds: null }, { $pull: { propertyIds: null } });
  await User.updateOne({ _id: userId, propertyId: null }, { $set: { propertyId } });
}

/** Active stays (with user summary) for a set of beds, keyed by bedId. */
export async function activeStaysByBed(bedIds: Types.ObjectId[]) {
  const map = new Map<
    string,
    {
      _id: Types.ObjectId;
      name: string;
      userId: Types.ObjectId;
      phoneNumber: string;
      profileImgUrl: string;
      totalAmount: number;
      securityAmount: number;
      paidAmount: number;
      pendingAmount: number;
      paymentStatus: string;
      startDate?: Date;
    }
  >();
  if (!bedIds.length) return map;
  const stays = await AssignedTenant.find(
    { bedId: { $in: bedIds }, isActive: true },
    {
      bedId: 1,
      userId: 1,
      totalAmount: 1,
      securityAmount: 1,
      paidAmount: 1,
      pendingAmount: 1,
      paymentStatus: 1,
      startDate: 1,
    }
  )
    .sort({ startDate: -1 })
    .lean();
  const users = await User.find(
    { _id: { $in: stays.map((s) => s.userId) } },
    { name: 1, profileImgUrl: 1, phoneNumber: 1 }
  ).lean();
  const userById = new Map(users.map((u) => [String(u._id), u]));
  for (const s of stays) {
    const key = String(s.bedId);
    if (map.has(key)) continue; // newest stay wins if data has duplicates
    const u = userById.get(String(s.userId));
    map.set(key, {
      _id: s._id,
      name: u?.name ?? "Unknown tenant",
      userId: s.userId,
      phoneNumber: u?.phoneNumber ?? "",
      profileImgUrl: u?.profileImgUrl || "/avatar.png",
      totalAmount: s.totalAmount ?? 0,
      securityAmount: s.securityAmount ?? 0,
      paidAmount: s.paidAmount ?? 0,
      pendingAmount: s.pendingAmount ?? 0,
      paymentStatus: s.paymentStatus ?? "Pending",
      startDate: s.startDate ?? undefined,
    });
  }
  return map;
}
