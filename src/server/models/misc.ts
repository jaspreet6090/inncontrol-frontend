import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const leadSchema = new Schema(
  {
    name: { type: String, required: true },
    phoneNumber: { type: String },
    email: { type: String },
    dob: Date,
    note: { type: String, default: "" },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "leads" }
);
leadSchema.index({ propertyId: 1 });

const announcementSchema = new Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    recipients: [{ type: Schema.Types.ObjectId, ref: "User" }],
    channels: [String],
    attachments: [String],
    expiresAt: Date,
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, collection: "announcements" }
);

const notificationSchema = new Schema(
  {
    title: { type: String, required: true },
    message: { type: String, default: "" },
    type: { type: String, default: "general" },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    tenantId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "notifications" }
);
notificationSchema.index({ propertyId: 1, createdAt: -1 });

const otpSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    otp: { type: String, required: true },
    purpose: { type: String, enum: ["signup", "reset"], default: "signup" },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "otps" }
);
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const meal = {
  time: { type: String, default: "" },
  options: {
    veg: { food: { type: String, default: "" }, preferences: [String] },
    nonVeg: { food: { type: String, default: "" }, preferences: [String] },
  },
};
const day = { breakfast: meal, lunch: meal, dinner: meal, notes: { type: String, default: "" } };
const plan = { monthly: { type: Number, default: 0 }, yearly: { type: Number, default: 0 } };

const messMenuSchema = new Schema(
  {
    // stored as a string in the original data
    propertyId: { type: String, required: true },
    weeklyMenu: {
      sunday: day,
      monday: day,
      tuesday: day,
      wednesday: day,
      thursday: day,
      friday: day,
      saturday: day,
    },
    pricing: { veg: plan, nonVeg: plan, jain: plan },
  },
  { timestamps: true, collection: "messmenus" }
);
messMenuSchema.index({ propertyId: 1 });

/** Bookkeeping of scheduled jobs. _id is the job name; lastDay is the last calendar day it billed. */
const cronRunSchema = new Schema(
  {
    _id: { type: String, required: true },
    lastDay: Date,
  },
  { timestamps: true, collection: "cronruns" }
);

export const Lead: Model<InferSchemaType<typeof leadSchema>> = models.Lead || model("Lead", leadSchema);
export const Announcement: Model<InferSchemaType<typeof announcementSchema>> =
  models.Announcement || model("Announcement", announcementSchema);
export const Notification: Model<InferSchemaType<typeof notificationSchema>> =
  models.Notification || model("Notification", notificationSchema);
export const Otp: Model<InferSchemaType<typeof otpSchema>> = models.Otp || model("Otp", otpSchema);
export const MessMenu: Model<InferSchemaType<typeof messMenuSchema>> =
  models.MessMenu || model("MessMenu", messMenuSchema);
export const CronRun: Model<InferSchemaType<typeof cronRunSchema>> =
  models.CronRun || model("CronRun", cronRunSchema);
