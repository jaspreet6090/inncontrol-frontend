import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** One stay of a tenant (user) in a bed. isActive=false once the stay is closed. */
const assignedTenantSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    floorId: { type: Schema.Types.ObjectId, ref: "Floor", required: true },
    roomId: { type: Schema.Types.ObjectId, ref: "Room", required: true },
    bedId: { type: Schema.Types.ObjectId, ref: "Bed", required: true },
    isActive: { type: Boolean, default: true },
    startDate: { type: Date, default: Date.now },
    endDate: Date,
    closedBy: { type: Schema.Types.ObjectId, ref: "User" },

    // rent: totalAmount = rent per cycle for this bed
    totalAmount: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    pendingAmount: { type: Number, default: 0 },
    securityAmount: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    discountNote: { type: String, default: "" },
    refundAmount: { type: Number, default: 0 },
    adjustedFromSecurity: { type: Number, default: 0 },
    // running balances: totalDue = everything owed so far minus everything paid
    carryForward: { type: Number, default: 0 },
    totalDue: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ["Pending", "Paid", "Partial"], default: "Pending" },
    paymentMethod: { type: String, enum: ["UPI", "Online", "Cash"], default: "Cash" },
    lastPaidOn: Date,
    rentCycle: { type: String, default: "monthly" },
    rentStartDay: { type: Number, min: 1, max: 31 },
  },
  { timestamps: true, collection: "assignedtenants" }
);
assignedTenantSchema.index({ propertyId: 1, isActive: 1 });
assignedTenantSchema.index({ roomId: 1, floorId: 1 });
assignedTenantSchema.index({ userId: 1, paymentStatus: 1 });

/** Money received from a tenant (rent, security deposit, or an adjustment). */
const tenantTransactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedTenantId: { type: Schema.Types.ObjectId, ref: "AssignedTenant", required: true },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ["rent", "security", "adjustment"], default: "rent" },
    category: { type: String, default: "rent" },
    direction: { type: String, enum: ["income", "expense"], default: "income" },
    method: { type: String, enum: ["UPI", "Online", "Cash"], default: "Cash" },
    date: { type: Date, default: Date.now },
    note: { type: String, default: "" },
    createdById: { type: Schema.Types.ObjectId, ref: "User" },
    /** Set on adjustments made for one specific due (POST /adjust/dues). */
    dueId: { type: Schema.Types.ObjectId, ref: "DueCollection" },
  },
  { timestamps: true, collection: "tenanttransactions" }
);
tenantTransactionSchema.index({ type: 1, date: 1, propertyId: 1 });
tenantTransactionSchema.index({ type: 1, userId: 1, date: 1, propertyId: 1 });

/** A charge raised against a tenant (monthly rent due, electricity bill, fine, ...). tenantId = user _id. */
const dueCollectionSchema = new Schema(
  {
    amount: { type: Number, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "DueCategory", required: true },
    categoryName: { type: String, required: true },
    dueDate: { type: Date, default: Date.now },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    tenantId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedTenantId: { type: Schema.Types.ObjectId, ref: "AssignedTenant" },
    addedBy: { type: Schema.Types.ObjectId, ref: "User" },
    note: String,
  },
  { timestamps: true, collection: "duecollections" }
);
dueCollectionSchema.index({ propertyId: 1, tenantId: 1 });
dueCollectionSchema.index({ propertyId: 1, tenantId: 1, dueDate: 1 });

const dueCategorySchema = new Schema(
  { name: { type: String, required: true }, isFixed: { type: Boolean, default: false } },
  { collection: "duecategories" }
);

/** Someone who paid an advance to book before moving in. */
const advanceUserSchema = new Schema(
  {
    name: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: String,
    advancePaidAmount: { type: Number, default: 0 },
    paymentDate: { type: Date, default: Date.now },
    notes: String,
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
  },
  { timestamps: true, collection: "advanceusers" }
);
advanceUserSchema.index({ propertyId: 1 });

/** Monthly snapshot written by the daily cron (occupancy + payment status counts). */
const monthlyTenantStatsSchema = new Schema(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    year: Number,
    month: String,
    monthNum: Number,
    occupancy: { totalBeds: Number, assignedBeds: Number, rate: Number },
    paymentStatusCount: { Pending: Number, Paid: Number, Partial: Number },
    lastUpdated: Date,
  },
  { collection: "monthlytenantstats" }
);
monthlyTenantStatsSchema.index({ propertyId: 1, year: 1, monthNum: 1 }, { unique: true });

export const AssignedTenant: Model<InferSchemaType<typeof assignedTenantSchema>> =
  models.AssignedTenant || model("AssignedTenant", assignedTenantSchema);
export const TenantTransaction: Model<InferSchemaType<typeof tenantTransactionSchema>> =
  models.TenantTransaction || model("TenantTransaction", tenantTransactionSchema);
export const DueCollection: Model<InferSchemaType<typeof dueCollectionSchema>> =
  models.DueCollection || model("DueCollection", dueCollectionSchema);
export const DueCategory: Model<InferSchemaType<typeof dueCategorySchema>> =
  models.DueCategory || model("DueCategory", dueCategorySchema);
export const AdvanceUser: Model<InferSchemaType<typeof advanceUserSchema>> =
  models.AdvanceUser || model("AdvanceUser", advanceUserSchema);
export const MonthlyTenantStats: Model<InferSchemaType<typeof monthlyTenantStatsSchema>> =
  models.MonthlyTenantStats || model("MonthlyTenantStats", monthlyTenantStatsSchema);
