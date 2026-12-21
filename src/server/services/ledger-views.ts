import { Types } from "mongoose";
import { AssignedTenant, User } from "../models";
import {
  allocate,
  calendarDay,
  dueBelongsToStay,
  loadLedgers,
  round,
  type DueLean,
  type OpenCharge,
  type StayLedger,
} from "./balance";

/** Shapes the ledger for the screens: open dues lists and passbooks. */

export type StayDoc = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  propertyId: Types.ObjectId;
  floorId: Types.ObjectId;
  roomId: Types.ObjectId;
  bedId: Types.ObjectId;
  isActive?: boolean | null;
  startDate?: Date | null;
  endDate?: Date | null;
  createdAt?: Date | null;
  rentStartDay?: number | null;
  totalAmount?: number | null;
  discountAmount?: number | null;
  securityAmount?: number | null;
  paymentStatus?: string | null;
  totalDue?: number | null;
  carryForward?: number | null;
  paidAmount?: number | null;
  pendingAmount?: number | null;
  lastPaidOn?: Date | null;
};

/** A due as the frontend reads it (TDue) plus how much of it is settled. `amount` = still open. */
export type DueRow = {
  _id: Types.ObjectId;
  amount: number;
  originalAmount: number;
  paidAmount: number;
  status: "Paid" | "Partial" | "Pending";
  categoryId: Types.ObjectId;
  categoryName: string;
  dueDate: Date | null;
  propertyId: Types.ObjectId;
  tenantId: Types.ObjectId;
  tenantName: string;
  assignedTenantId: Types.ObjectId;
  addedBy: Types.ObjectId | null;
  note: string;
  createdAt: Date | null;
  updatedAt: Date | null;
};

function toDueRow(c: OpenCharge, due: DueLean, stayId: Types.ObjectId, tenantName: string): DueRow {
  return {
    _id: due._id,
    amount: c.remaining,
    originalAmount: c.amount,
    paidAmount: c.paid,
    status: c.remaining <= 0.004 ? "Paid" : c.paid > 0 ? "Partial" : "Pending",
    categoryId: due.categoryId,
    categoryName: due.categoryName,
    dueDate: due.dueDate ?? null,
    propertyId: due.propertyId,
    tenantId: due.tenantId,
    tenantName,
    assignedTenantId: stayId,
    addedBy: due.addedBy ?? null,
    note: due.note ?? "",
    createdAt: due.createdAt ?? null,
    updatedAt: due.updatedAt ?? null,
  };
}

export async function tenantNames(userIds: Types.ObjectId[]) {
  const users = await User.find({ _id: { $in: userIds } }, { name: 1 }).lean();
  return new Map(users.map((u) => [String(u._id), u.name?.trim() || "Guest"]));
}

/** Dues of the given stays, newest first. Only open ones unless includeSettled. */
export async function duesOfStays(stays: StayDoc[], includeSettled = false): Promise<DueRow[]> {
  const ledgers = await loadLedgers(stays);
  const names = await tenantNames([...new Set(stays.map((s) => String(s.userId)))].map((id) => new Types.ObjectId(id)));
  const rows: DueRow[] = [];
  for (const s of stays) {
    const ledger = ledgers.get(String(s._id));
    if (!ledger) continue;
    for (const c of allocate(ledger)) {
      if (!c.id || !c.due) continue;
      if (!includeSettled && c.remaining <= 0.004) continue;
      rows.push(toDueRow(c, c.due, s._id, names.get(String(s.userId)) ?? "Guest"));
    }
  }
  return rows.sort(
    (a, b) =>
      (b.dueDate?.getTime() ?? 0) - (a.dueDate?.getTime() ?? 0) ||
      (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
  );
}

/** Settlement state of one due inside its stay's ledger. */
export function dueState(ledger: StayLedger, dueId: Types.ObjectId) {
  return allocate(ledger).find((c) => c.id && String(c.id) === String(dueId)) ?? null;
}

/** The stay a due belongs to (linked stay, or the tenant's stay running when it was raised). */
export async function stayOfDue(due: DueLean): Promise<StayDoc | null> {
  if (due.assignedTenantId) return AssignedTenant.findById(due.assignedTenantId).lean<StayDoc>();
  const stays = await AssignedTenant.find({ userId: due.tenantId, propertyId: due.propertyId })
    .sort({ startDate: -1 })
    .lean<StayDoc[]>();
  return stays.find((s) => dueBelongsToStay(due, s)) ?? null;
}

export type PassbookEntry = {
  _id: string;
  date: Date;
  type: "Paid" | "Due";
  method: string;
  amount: number;
  note: string;
  category: string;
  /** Balance after this entry (charges − payments that count). */
  balance: number;
};

const PAYMENT_LABEL: Record<string, string> = {
  rent: "Rent payment",
  adjustment: "Due adjusted",
  security: "Security deposit",
};

/** All charges and money received of the given stays, newest first, with a running balance. */
export function passbookEntries(ledgers: StayLedger[]): PassbookEntry[] {
  type Ev = PassbookEntry & { delta: number; order: number };
  const events: Ev[] = [];
  for (const l of ledgers) {
    for (const ch of l.charges) {
      events.push({
        _id: ch.id ? String(ch.id) : `carried-${l.stay._id}`,
        date: ch.date,
        type: "Due",
        method: "-",
        amount: ch.amount,
        note: ch.note ? `${ch.categoryName} - ${ch.note}` : ch.categoryName,
        category: ch.categoryName,
        balance: 0,
        delta: ch.amount,
        order: 0,
      });
    }
    for (const p of l.payments) {
      events.push({
        _id: String(p.id),
        date: p.date,
        type: "Paid",
        method: p.method,
        amount: p.amount,
        note: p.note || PAYMENT_LABEL[p.type] || "Payment",
        category: p.type,
        balance: 0,
        delta: p.counts ? -p.amount : 0,
        order: 1,
      });
    }
  }
  events.sort((a, b) => a.date.getTime() - b.date.getTime() || a.order - b.order || a._id.localeCompare(b._id));
  let running = 0;
  for (const e of events) {
    running = round(running + e.delta);
    e.balance = running;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return events.reverse().map(({ delta, order, ...e }) => e);
}

/** Entries on or after a calendar day (public passbook: last three months). */
export const entriesSince = (entries: PassbookEntry[], since: Date) =>
  entries.filter((e) => calendarDay(e.date) >= since);
