import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** Day-to-day property expense (vegetables, sweeper, repairs...). */
const expenseSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: "ExpenseCategory", required: true },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    paidBy: { type: Schema.Types.ObjectId, ref: "User" },
    paidTo: { type: String, default: "" },
    description: { type: String, default: "" },
    collectionMode: { type: String, default: "Cash" },
    billImage: { type: String, default: null },
  },
  { timestamps: true, collection: "expenses" }
);
expenseSchema.index({ propertyId: 1 });
expenseSchema.index({ date: -1 });
expenseSchema.index({ categoryId: 1 });

/** Global categories have no userId; an owner's custom categories carry their userId. */
const expenseCategorySchema = new Schema(
  {
    name: { type: String, required: true },
    icon: { type: String, default: "📝" },
    description: { type: String, default: "" },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "expensecategories" }
);

/** Owner-level income/expense ledger (EMI, salaries, mess income...). */
const financeEntrySchema = new Schema(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    date: { type: Date, default: Date.now },
    categoryId: { type: Schema.Types.ObjectId },
    category: { type: String, required: true },
    amountType: { type: String, enum: ["fixed", "variable"], default: "variable" },
    amount: { type: Number, required: true },
    description: { type: String, default: "" },
  },
  { timestamps: true, collection: "financeentries" }
);
financeEntrySchema.index({ propertyId: 1, date: -1 });

export const Expense: Model<InferSchemaType<typeof expenseSchema>> =
  models.Expense || model("Expense", expenseSchema);
export const ExpenseCategory: Model<InferSchemaType<typeof expenseCategorySchema>> =
  models.ExpenseCategory || model("ExpenseCategory", expenseCategorySchema);
export const FinanceEntry: Model<InferSchemaType<typeof financeEntrySchema>> =
  models.FinanceEntry || model("FinanceEntry", financeEntrySchema);
