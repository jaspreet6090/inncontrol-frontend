import { Types } from "mongoose";
import { AssignedTenant, DueCollection, TenantTransaction } from "../models";

/**
 * Money ledger of a stay (one assignedtenants document).
 *
 *   charges  = duecollections raised against the stay (monthly "Rent Due", electricity, fines...)
 *   payments = tenanttransactions of the stay with type "rent" or "adjustment"
 *   balance  = sum(charges) − sum(payments)          (> 0: tenant owes, < 0: advance/credit)
 *
 * Security deposits (type "security") are money held, not payments: they never change the balance
 * and are tracked in assignedtenants.securityAmount.
 *
 * Rent is charged in advance: one "Rent Due" charge at the start of every cycle (the first one when
 * the bed is assigned, the next ones by the daily cron on the rent day).
 *
 * ── Data from the original backend (created before LEDGER_CUTOVER) ─────────────────────────────
 * The old backend worked differently, so its records are read with its own meaning:
 *  - a rent payment paid the cycle in progress; on the rent day the old cron turned the UNPAID part
 *    of the cycle that had just ended into a "Rent Due" charge (no charge if it was fully paid).
 *    So old charges are already net of the rent paid in their cycle (checked on the real data:
 *    767 of 774 old cron charges equal rent − rent paid in that cycle).
 *  - "adjusting" a due recorded an "adjustment" transaction AND deleted the due.
 *  - the cycle in progress was never a charge: it lived in pendingAmount.
 * Therefore, for an old stay:
 *  - old charges count as they are (they are the arrears the old system still showed);
 *  - old adjustments and old rent payments do NOT count again (already netted / due deleted),
 *    except rent payments made during the cycle that was in progress at the cutover;
 *  - the rent of that in-progress cycle is added once, as a virtual charge (no record), because
 *    the old cron would have billed it at its end and the new cron only bills later cycles.
 * Everything created from the cutover on follows the simple rule above.
 */

/** "Rent Due" category (duecategories). */
export const RENT_DUE_CATEGORY_ID = new Types.ObjectId("687fd1da375ece1f8e12329c");
export const RENT_DUE_CATEGORY_NAME = "Rent Due";

/** Calendar days (rent day, "today") are read in this timezone. */
export const APP_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

/**
 * Records created before this instant come from the original backend (last old cron run:
 * 2026-12-19T21:00Z). If the data is re-imported from the old database later, set
 * LEDGER_CUTOVER to the time of that final export.
 */
export const LEDGER_CUTOVER = (() => {
  const d = new Date(process.env.LEDGER_CUTOVER || "2026-12-20T00:00:00.000Z");
  return Number.isNaN(d.getTime()) ? new Date("2026-12-20T00:00:00.000Z") : d;
})();

const DAY_MS = 86_400_000;
/** The old cron ran at 21:00 UTC on each stay's rent day. */
const OLD_CRON_HOUR_UTC = 21;

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Calendar helpers. A "calendar day" is a Date at UTC midnight carrying the date label, which is
// also how the frontend sends dates (helpers/date-adjustment.ts) and how rent dues are stored.
// ─────────────────────────────────────────────────────────────────────────────────────────────

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The calendar day (in APP_TIMEZONE) of an instant, as a UTC-midnight Date. */
export function calendarDay(d: Date | string | number): Date {
  const parts = dayFormatter.formatToParts(new Date(d));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(Date.UTC(get("year"), get("month") - 1, get("day")));
}

/** Today's calendar day in APP_TIMEZONE. */
export const todayDay = (now = new Date()) => calendarDay(now);

/** Parses "YYYY-MM-DD" into a calendar day, or null. */
export function parseDay(s: string | undefined | null): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCMonth() === Number(m[2]) - 1 ? d : null;
}

export const addDays = (day: Date, n: number) => new Date(day.getTime() + n * DAY_MS);

/** The rent day of a month, clamped to the month's last day (31 → 28/29 Feb, 30 Apr...). */
export function cycleDay(year: number, month: number, day: number) {
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(Math.max(1, day), last)));
}

type StayLike = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  propertyId: Types.ObjectId;
  startDate?: Date | null;
  endDate?: Date | null;
  isActive?: boolean | null;
  rentStartDay?: number | null;
  createdAt?: Date | null;
  totalAmount?: number | null;
  discountAmount?: number | null;
};

/** Day of month rent is due for a stay. */
export const rentDayOf = (stay: Pick<StayLike, "rentStartDay" | "startDate">) =>
  stay.rentStartDay || (stay.startDate ? calendarDay(stay.startDate).getUTCDate() : 1);

/** Rent charged per cycle: rent minus the standing discount. */
export const cycleRent = (stay: Pick<StayLike, "totalAmount" | "discountAmount">) =>
  round(Math.max(0, num(stay.totalAmount) - num(stay.discountAmount)));

/**
 * Start (calendar day) of the rent cycle that contains `now`: the latest rent day on or before
 * today, never before the stay's own start day.
 */
export function currentCycleStart(stay: Pick<StayLike, "rentStartDay" | "startDate">, now = new Date()) {
  const today = todayDay(now);
  const day = rentDayOf(stay);
  let start = cycleDay(today.getUTCFullYear(), today.getUTCMonth(), day);
  if (start > today) start = cycleDay(today.getUTCFullYear(), today.getUTCMonth() - 1, day);
  const first = stay.startDate ? calendarDay(stay.startDate) : null;
  return first && start < first ? first : start;
}

/** The rent day of the current month for a stay (clamped). */
export const rentDayThisMonth = (stay: Pick<StayLike, "rentStartDay" | "startDate">, today: Date) =>
  cycleDay(today.getUTCFullYear(), today.getUTCMonth(), rentDayOf(stay));

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Ledger
// ─────────────────────────────────────────────────────────────────────────────────────────────

export type DueLean = {
  _id: Types.ObjectId;
  amount: number;
  categoryId: Types.ObjectId;
  categoryName: string;
  dueDate?: Date | null;
  propertyId: Types.ObjectId;
  tenantId: Types.ObjectId;
  assignedTenantId?: Types.ObjectId | null;
  addedBy?: Types.ObjectId | null;
  note?: string | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

export type TxLean = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  assignedTenantId: Types.ObjectId;
  propertyId: Types.ObjectId;
  amount: number;
  type?: string | null;
  category?: string | null;
  method?: string | null;
  date?: Date | null;
  note?: string | null;
  createdById?: Types.ObjectId | null;
  createdAt?: Date | null;
  /** Set on adjustments made through POST /adjust/dues: the due this payment settled. */
  dueId?: Types.ObjectId | null;
};

export type LedgerCharge = {
  /** null for the virtual carried-over rent of an old stay. */
  id: Types.ObjectId | null;
  amount: number;
  /** When it was raised (passbook date): dueDate for new charges, createdAt for old ones. */
  date: Date;
  /** Calendar day used for cycle bucketing and oldest-first settlement. */
  cycleDate: Date;
  categoryId: Types.ObjectId;
  categoryName: string;
  note: string;
  legacy: boolean;
  due: DueLean | null;
};

export type LedgerPayment = {
  id: Types.ObjectId;
  amount: number;
  date: Date;
  type: string;
  method: string;
  note: string;
  legacy: boolean;
  /** true when the payment reduces the balance (rent/adjustment, see legacy rules). */
  counts: boolean;
  dueId: Types.ObjectId | null;
  tx: TxLean;
};

export type StayLedger = {
  stay: StayLike;
  charges: LedgerCharge[];
  /** Every transaction of the stay, oldest first (security deposits included, counts=false). */
  payments: LedgerPayment[];
  balance: number;
  cycleStart: Date;
  cycleCharges: number;
  paidThisCycle: number;
  carryForward: number;
  lastPaidOn: Date | null;
};

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);
export const round = (n: number) => Math.round(n * 100) / 100;
const sameId = (a: unknown, b: unknown) => a != null && b != null && String(a) === String(b);
const createdOf = (doc: { _id: Types.ObjectId; createdAt?: Date | null }) =>
  doc.createdAt ? new Date(doc.createdAt) : doc._id.getTimestamp();
export const isLegacyRecord = (doc: { _id: Types.ObjectId; createdAt?: Date | null }) =>
  createdOf(doc) < LEDGER_CUTOVER;

/** Date that places a charge inside a stay's period: createdAt for old charges, dueDate for new ones. */
const windowDateOf = (due: DueLean) =>
  isLegacyRecord(due) ? createdOf(due) : due.dueDate ? new Date(due.dueDate) : createdOf(due);

/** First calendar day of a stay (the earlier of startDate and creation). */
function stayFromDay(stay: StayLike) {
  const days = [stay.startDate, stay.createdAt].filter(Boolean).map((d) => calendarDay(d as Date));
  return days.length ? new Date(Math.min(...days.map((d) => d.getTime()))) : new Date(0);
}

/**
 * Whether a charge belongs to a stay. Charges linked by assignedTenantId belong to that stay;
 * unlinked ones (all old data) belong to the tenant's stay in that property that was running when
 * they were raised. A closed stay only keeps charges dated on or before its end date.
 */
export function dueBelongsToStay(due: DueLean, stay: StayLike) {
  if (due.assignedTenantId) {
    if (!sameId(due.assignedTenantId, stay._id)) return false;
  } else {
    if (!sameId(due.tenantId, stay.userId) || !sameId(due.propertyId, stay.propertyId)) return false;
    if (calendarDay(createdOf(due)) < stayFromDay(stay)) return false;
  }
  if (!stay.isActive && stay.endDate && calendarDay(windowDateOf(due)) > calendarDay(stay.endDate)) return false;
  return true;
}

/** Mongo filter for the candidate charges of a stay (refine with dueBelongsToStay). */
export const chargeCandidatesFilter = (stay: StayLike) => ({
  $or: [
    { assignedTenantId: stay._id },
    { tenantId: stay.userId, propertyId: stay.propertyId, assignedTenantId: null },
  ],
});

/** Latest old-cron run (rent day, 21:00 UTC; months without that day were skipped) at or before `at`. */
function lastOldRoll(stay: StayLike, at: Date): Date | null {
  const day = rentDayOf(stay);
  const started = createdOf(stay as { _id: Types.ObjectId; createdAt?: Date | null });
  const startRef = stay.startDate && new Date(stay.startDate) > started ? new Date(stay.startDate) : started;
  // The old cron never billed on the day the stay started.
  const firstValidDay = Date.UTC(startRef.getUTCFullYear(), startRef.getUTCMonth(), startRef.getUTCDate() + 1);
  let y = at.getUTCFullYear();
  let m = at.getUTCMonth();
  for (let i = 0; i < 4; i++) {
    const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    if (day <= last) {
      const roll = new Date(Date.UTC(y, m, day, OLD_CRON_HOUR_UTC));
      if (roll <= at) return roll.getTime() >= firstValidDay ? roll : null;
    }
    m -= 1;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
  }
  return null;
}

/** Builds the ledger of a stay from its charges (already filtered) and transactions. */
export function buildLedger(stay: StayLike, dues: DueLean[], txs: TxLean[], now = new Date()): StayLedger {
  const charges: LedgerCharge[] = dues.map((d) => ({
    id: d._id,
    amount: num(d.amount),
    date: windowDateOf(d),
    cycleDate: calendarDay(d.dueDate ?? createdOf(d)),
    categoryId: d.categoryId,
    categoryName: d.categoryName,
    note: d.note ?? "",
    legacy: isLegacyRecord(d),
    due: d,
  }));

  // Old stay: the cycle that was in progress at the cutover (or when it ended, if earlier).
  let legacyCycleStart: Date | null = null;
  let legacyRef: Date | null = null;
  if (isLegacyRecord(stay as { _id: Types.ObjectId; createdAt?: Date | null })) {
    const ended = !stay.isActive && stay.endDate ? new Date(stay.endDate) : null;
    legacyRef = ended && ended < LEDGER_CUTOVER ? ended : LEDGER_CUTOVER;
    const created = createdOf(stay as { _id: Types.ObjectId; createdAt?: Date | null });
    legacyCycleStart = lastOldRoll(stay, legacyRef) ?? created;
    const rent = cycleRent(stay);
    if (rent > 0) {
      charges.push({
        id: null,
        amount: rent,
        date: legacyCycleStart,
        cycleDate: calendarDay(legacyCycleStart),
        categoryId: RENT_DUE_CATEGORY_ID,
        categoryName: RENT_DUE_CATEGORY_NAME,
        note: "Rent of the cycle in progress when records moved to the new system",
        legacy: true,
        due: null,
      });
    }
  }

  const payments: LedgerPayment[] = txs
    .map((t) => {
      const legacy = isLegacyRecord(t);
      const created = createdOf(t);
      const type = t.type ?? "rent";
      let counts = type === "rent" || type === "adjustment";
      if (counts && legacy) {
        counts =
          type === "rent" &&
          legacyCycleStart != null &&
          legacyRef != null &&
          created >= legacyCycleStart &&
          created <= legacyRef;
      }
      return {
        id: t._id,
        amount: num(t.amount),
        date: t.date ? new Date(t.date) : created,
        type,
        method: t.method ?? "Cash",
        note: t.note ?? "",
        legacy,
        counts,
        dueId: t.dueId ? new Types.ObjectId(String(t.dueId)) : null,
        tx: t,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime() || a.id.toString().localeCompare(b.id.toString()));

  charges.sort(
    (a, b) =>
      a.cycleDate.getTime() - b.cycleDate.getTime() ||
      a.date.getTime() - b.date.getTime() ||
      String(a.id ?? "").localeCompare(String(b.id ?? ""))
  );

  const totalCharges = charges.reduce((s, c) => s + c.amount, 0);
  const counted = payments.filter((p) => p.counts);
  const totalPaid = counted.reduce((s, p) => s + p.amount, 0);
  const balance = round(totalCharges - totalPaid);

  const refNow = !stay.isActive && stay.endDate && new Date(stay.endDate) < now ? new Date(stay.endDate) : now;
  const cycleStart = currentCycleStart(stay, refNow);
  const cycleCharges = round(charges.filter((c) => c.cycleDate >= cycleStart).reduce((s, c) => s + c.amount, 0));
  const paidThisCycle = round(
    counted.filter((p) => calendarDay(p.date) >= cycleStart).reduce((s, p) => s + p.amount, 0)
  );
  const moneyIn = payments.filter((p) => p.type === "rent" || p.type === "adjustment");
  const lastPaidOn = moneyIn.length ? moneyIn[moneyIn.length - 1].date : null;

  return {
    stay,
    charges,
    payments,
    balance,
    cycleStart,
    cycleCharges,
    paidThisCycle,
    carryForward: round(balance - cycleCharges + paidThisCycle),
    lastPaidOn,
  };
}

export type OpenCharge = LedgerCharge & { paid: number; remaining: number };

/**
 * Settles charges with the payments that count: an adjustment made for a specific due goes to
 * that due first; everything else (and any excess) settles the oldest charges first.
 * Returns every charge with how much of it is paid and still open.
 */
export function allocate(ledger: StayLedger): OpenCharge[] {
  const rows: OpenCharge[] = ledger.charges.map((c) => ({ ...c, paid: 0, remaining: c.amount }));
  const byId = new Map(rows.filter((r) => r.id).map((r) => [String(r.id), r]));
  let pool = 0;
  for (const p of ledger.payments) {
    if (!p.counts) continue;
    const target = p.dueId ? byId.get(String(p.dueId)) : undefined;
    if (target) {
      const used = Math.min(target.remaining, p.amount);
      target.paid = round(target.paid + used);
      target.remaining = round(target.remaining - used);
      pool += p.amount - used;
    } else {
      pool += p.amount;
    }
  }
  for (const r of rows) {
    if (pool <= 0.004) break;
    const used = Math.min(r.remaining, pool);
    r.paid = round(r.paid + used);
    r.remaining = round(r.remaining - used);
    pool = round(pool - used);
  }
  return rows;
}

/** Loads one stay's charges and transactions and builds its ledger. */
export async function loadStayLedger(stay: StayLike, now = new Date()): Promise<StayLedger> {
  const [dues, txs] = await Promise.all([
    DueCollection.find(chargeCandidatesFilter(stay)).lean<DueLean[]>(),
    TenantTransaction.find({ assignedTenantId: stay._id }).lean<TxLean[]>(),
  ]);
  return buildLedger(
    stay,
    dues.filter((d) => dueBelongsToStay(d, stay)),
    txs,
    now
  );
}

/**
 * Loads the ledgers of many stays with two queries (lists, reports, cron). Charges are matched
 * to stays with the same rules as loadStayLedger.
 */
export async function loadLedgers(stays: StayLike[], now = new Date()): Promise<Map<string, StayLedger>> {
  const result = new Map<string, StayLedger>();
  if (!stays.length) return result;
  const propertyIds = [...new Set(stays.map((s) => String(s.propertyId)))].map((id) => new Types.ObjectId(id));
  const userIds = [...new Set(stays.map((s) => String(s.userId)))].map((id) => new Types.ObjectId(id));
  const [dues, txs] = await Promise.all([
    DueCollection.find({
      $or: [
        { assignedTenantId: { $in: stays.map((s) => s._id) } },
        { propertyId: { $in: propertyIds }, tenantId: { $in: userIds }, assignedTenantId: null },
      ],
    }).lean<DueLean[]>(),
    TenantTransaction.find({ assignedTenantId: { $in: stays.map((s) => s._id) } }).lean<TxLean[]>(),
  ]);

  const staysByTenant = new Map<string, StayLike[]>();
  for (const s of stays) {
    const key = `${s.userId}:${s.propertyId}`;
    staysByTenant.set(key, [...(staysByTenant.get(key) ?? []), s]);
  }
  const duesByStay = new Map<string, DueLean[]>();
  for (const d of dues) {
    const candidates = d.assignedTenantId
      ? stays.filter((s) => sameId(s._id, d.assignedTenantId))
      : staysByTenant.get(`${d.tenantId}:${d.propertyId}`) ?? [];
    const owner = candidates.find((s) => dueBelongsToStay(d, s));
    if (owner) duesByStay.set(String(owner._id), [...(duesByStay.get(String(owner._id)) ?? []), d]);
  }
  const txByStay = new Map<string, TxLean[]>();
  for (const t of txs) txByStay.set(String(t.assignedTenantId), [...(txByStay.get(String(t.assignedTenantId)) ?? []), t]);

  for (const s of stays) {
    result.set(String(s._id), buildLedger(s, duesByStay.get(String(s._id)) ?? [], txByStay.get(String(s._id)) ?? [], now));
  }
  return result;
}

/** Cached fields of assignedtenants derived from a ledger. */
export function cachedFields(ledger: StayLedger) {
  const { balance, paidThisCycle } = ledger;
  return {
    totalDue: balance,
    carryForward: ledger.carryForward,
    paidAmount: paidThisCycle,
    pendingAmount: Math.max(0, balance),
    paymentStatus: balance <= 0 ? "Paid" : paidThisCycle > 0 ? "Partial" : "Pending",
    lastPaidOn: ledger.lastPaidOn,
  } as const;
}

async function saveCachedFields(stayId: Types.ObjectId, ledger: StayLedger) {
  const { lastPaidOn, ...rest } = cachedFields(ledger);
  await AssignedTenant.updateOne(
    { _id: stayId },
    lastPaidOn ? { $set: { ...rest, lastPaidOn } } : { $set: rest, $unset: { lastPaidOn: 1 } }
  );
}

/**
 * Recomputes and saves the cached money fields of one stay (assignedtenants document):
 *   totalDue      = balance (charges − payments; negative = advance)
 *   carryForward  = balance before the current cycle's charges (and payments)
 *   paidAmount    = paid during the current rent cycle
 *   pendingAmount = max(0, balance)
 *   paymentStatus = Paid if balance ≤ 0, Partial if something was paid this cycle, else Pending
 *   lastPaidOn    = date of the latest rent/adjustment payment
 * Call it after any change to a stay's charges or transactions.
 */
export async function recalcStay(assignedTenantId: Types.ObjectId | string): Promise<void> {
  if (!Types.ObjectId.isValid(String(assignedTenantId))) return;
  const id = new Types.ObjectId(String(assignedTenantId));
  const stay = await AssignedTenant.findById(id).lean<StayLike>();
  if (!stay) return;
  await saveCachedFields(id, await loadStayLedger(stay));
}

/** recalcStay for many stays at once (two queries + one write per stay). */
export async function recalcStays(stays: StayLike[], now = new Date()): Promise<number> {
  const ledgers = await loadLedgers(stays, now);
  const ops = [...ledgers.entries()].map(([id, ledger]) => {
    const { lastPaidOn, ...rest } = cachedFields(ledger);
    return {
      updateOne: {
        filter: { _id: new Types.ObjectId(id) },
        update: lastPaidOn ? { $set: { ...rest, lastPaidOn } } : { $set: rest, $unset: { lastPaidOn: 1 as const } },
      },
    };
  });
  if (ops.length) await AssignedTenant.bulkWrite(ops, { ordered: false });
  return ops.length;
}
