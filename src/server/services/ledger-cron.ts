import { Types } from "mongoose";
import { AssignedTenant, Bed, CronRun, DueCollection, MonthlyTenantStats, Property, Room } from "../models";
import {
  LEDGER_CUTOVER,
  RENT_DUE_CATEGORY_ID,
  RENT_DUE_CATEGORY_NAME,
  addDays,
  calendarDay,
  cycleRent,
  recalcStays,
  rentDayThisMonth,
} from "./balance";
import { tenantNames, type StayDoc } from "./ledger-views";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAILY_JOB = "daily";
/** How far back a run goes to bill the rent days of runs that failed or were skipped. */
export const MAX_CATCH_UP_DAYS = 31;

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/**
 * The calendar days the next real run must bill: every day after the last day already billed, up
 * to today. The very first run starts at the ledger cutover. Never more than MAX_CATCH_UP_DAYS.
 * Days already billed are never billed again, so a rent charge an owner deleted stays deleted.
 */
export async function pendingDays(today: Date) {
  const run = await CronRun.findById(DAILY_JOB).lean();
  let start = run?.lastDay ? addDays(new Date(run.lastDay), 1) : calendarDay(LEDGER_CUTOVER);
  const earliest = addDays(today, -(MAX_CATCH_UP_DAYS - 1));
  if (start < earliest) start = earliest;
  const days: Date[] = [];
  for (let d = start; d <= today; d = addDays(d, 1)) days.push(d);
  return days;
}

/** Records that every day up to `day` is billed. */
export const markBilledThrough = (day: Date) =>
  CronRun.updateOne({ _id: DAILY_JOB }, { $max: { lastDay: day } }, { upsert: true });

type RentCharge = {
  assignedTenantId: Types.ObjectId;
  userId: Types.ObjectId;
  propertyId: Types.ObjectId;
  amount: number;
  dueDate: Date;
};

/**
 * Bills the new cycle's "Rent Due" of every active stay whose rent day is `day` (rent day clamped
 * to the month's last day). Idempotent: a stay never gets two Rent Due charges dated the same day,
 * whoever created the first one (add-tenant bills the first cycle itself).
 */
async function billRentForDay(day: Date, stays: StayDoc[], dryRun: boolean) {
  const out = { charges: [] as RentCharge[], skippedExisting: 0, notJoinedYet: 0 };
  // Cycles that started before the cutover were billed by the original backend's rules.
  if (day < calendarDay(LEDGER_CUTOVER)) return out;

  const candidates: { stay: StayDoc; amount: number }[] = [];
  for (const stay of stays) {
    if (rentDayThisMonth(stay, day).getTime() !== day.getTime()) continue;
    if (stay.startDate && calendarDay(stay.startDate) > day) {
      out.notJoinedYet++;
      continue;
    }
    const amount = cycleRent(stay);
    if (amount > 0) candidates.push({ stay, amount });
  }
  if (!candidates.length) return out;

  const existing = await DueCollection.find(
    {
      categoryId: RENT_DUE_CATEGORY_ID,
      dueDate: { $gte: day, $lt: addDays(day, 1) },
      $or: [
        { assignedTenantId: { $in: candidates.map((x) => x.stay._id) } },
        { tenantId: { $in: candidates.map((x) => x.stay.userId) }, assignedTenantId: null },
      ],
    },
    { assignedTenantId: 1, tenantId: 1, propertyId: 1 }
  ).lean();
  const alreadyBilled = (s: StayDoc) =>
    existing.some((d) =>
      d.assignedTenantId
        ? String(d.assignedTenantId) === String(s._id)
        : String(d.tenantId) === String(s.userId) && String(d.propertyId) === String(s.propertyId)
    );

  for (const { stay, amount } of candidates) {
    if (alreadyBilled(stay)) {
      out.skippedExisting++;
      continue;
    }
    if (!dryRun) {
      const res = await DueCollection.updateOne(
        { categoryId: RENT_DUE_CATEGORY_ID, assignedTenantId: stay._id, dueDate: day },
        {
          $setOnInsert: {
            amount,
            categoryName: RENT_DUE_CATEGORY_NAME,
            propertyId: stay.propertyId,
            tenantId: stay.userId,
          },
        },
        { upsert: true }
      );
      if (!res.upsertedCount) {
        out.skippedExisting++;
        continue;
      }
    }
    out.charges.push({ assignedTenantId: stay._id, userId: stay.userId, propertyId: stay.propertyId, amount, dueDate: day });
  }
  return out;
}

/**
 * The daily job:
 *  1. bills the rent cycles that start on each of `days` (today, plus any day a failed run missed);
 *  2. recalculates every active stay (cycle-based fields such as paidAmount roll over);
 *  3. upserts this month's monthlytenantstats snapshot for every property.
 * With dryRun nothing is written; the summary says what would be. With markDone the billed days
 * are recorded so later runs do not bill them again (real scheduled runs only).
 */
export async function runDailyCron(opts: { today: Date; days: Date[]; dryRun: boolean; markDone: boolean; now?: Date }) {
  const { today, days, dryRun } = opts;
  const now = opts.now ?? new Date();
  const stays = await AssignedTenant.find({ isActive: true }).lean<StayDoc[]>();

  // 1. Rent charges
  const billed: RentCharge[] = [];
  let skippedExisting = 0;
  let notJoinedYet = 0;
  for (const day of days) {
    const res = await billRentForDay(day, stays, dryRun);
    billed.push(...res.charges);
    skippedExisting += res.skippedExisting;
    notJoinedYet += res.notJoinedYet;
  }
  if (opts.markDone && !dryRun) await markBilledThrough(today);
  const names = await tenantNames(billed.map((x) => x.userId));
  const charges = billed.map(({ userId, ...x }) => ({
    ...x,
    dueDate: isoDay(x.dueDate),
    tenant: names.get(String(userId)) ?? "Guest",
    created: !dryRun,
  }));

  // 2. Cached balances
  const staysRecalculated = dryRun ? 0 : await recalcStays(stays, now);

  // 3. Monthly snapshot
  const [properties, rooms, bedCounts, fresh] = await Promise.all([
    Property.find({}, { _id: 1 }).lean(),
    Room.find({}, { _id: 1, propertyId: 1 }).lean(),
    Bed.aggregate<{ _id: Types.ObjectId; n: number }>([{ $group: { _id: "$roomId", n: { $sum: 1 } } }]),
    dryRun ? Promise.resolve(stays) : AssignedTenant.find({ isActive: true }, { propertyId: 1, paymentStatus: 1 }).lean(),
  ]);
  const bedsByRoom = new Map(bedCounts.map((b) => [String(b._id), b.n]));
  const year = today.getUTCFullYear();
  const monthNum = today.getUTCMonth() + 1;
  const allStats = properties.map((p) => {
    const pid = String(p._id);
    const totalBeds = rooms
      .filter((rm) => String(rm.propertyId) === pid)
      .reduce((s, rm) => s + (bedsByRoom.get(String(rm._id)) ?? 0), 0);
    const active = fresh.filter((s) => String(s.propertyId) === pid);
    const paymentStatusCount: Record<string, number> = {};
    for (const s of active) {
      const k = s.paymentStatus || "Pending";
      paymentStatusCount[k] = (paymentStatusCount[k] ?? 0) + 1;
    }
    return {
      propertyId: p._id,
      occupancy: { totalBeds, assignedBeds: active.length, rate: totalBeds ? (active.length / totalBeds) * 100 : 0 },
      paymentStatusCount,
    };
  });
  // Like the original job, properties without beds or guests get no snapshot.
  const stats = allStats.filter((s) => s.occupancy.totalBeds > 0 || s.occupancy.assignedBeds > 0);
  if (!dryRun && stats.length) {
    await MonthlyTenantStats.bulkWrite(
      stats.map((s) => ({
        updateOne: {
          filter: { propertyId: s.propertyId, year, monthNum },
          update: {
            $set: {
              month: MONTHS[monthNum - 1],
              occupancy: s.occupancy,
              paymentStatusCount: s.paymentStatusCount,
              lastUpdated: now,
            },
          },
          upsert: true,
        },
      })),
      { ordered: false }
    );
  }

  return {
    date: isoDay(today),
    daysBilled: days.map(isoDay),
    dryRun,
    activeStays: stays.length,
    rentCharges: {
      created: dryRun ? 0 : charges.length,
      wouldCreate: dryRun ? charges.length : undefined,
      skippedExisting,
      notJoinedYet,
      totalAmount: charges.reduce((s, x) => s + x.amount, 0),
      items: charges,
    },
    staysRecalculated,
    monthlyStats: { year, month: MONTHS[monthNum - 1], properties: stats.length, written: !dryRun, items: stats },
  };
}
