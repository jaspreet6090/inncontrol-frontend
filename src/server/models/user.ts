import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const verificationStep = new Schema(
  {
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    reviewedAt: { type: Date, default: null },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

/**
 * Warden permissions are stored as an array (the original backend's shape):
 *   [{ propertyId, permissions: [{ resource, modules: [{ name, actions }] }] }]
 * The API returns them as a map; see serializeUser in lib/serialize.ts.
 */
const propertyPermission = new Schema({
  propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
  permissions: [
    {
      _id: false,
      resource: String,
      modules: [{ _id: false, name: String, actions: [String] }],
    },
  ],
});

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phoneNumber: { type: String, trim: true },
    password: { type: String },
    googleId: { type: String },
    role: { type: String, enum: ["admin", "user", "warden"], default: "user" },
    status: { type: String, enum: ["active", "pending", "suspended", "rejected"], default: "pending" },
    currency: { type: String, default: "INR" },
    profileImgUrl: { type: String, default: "" },

    // tenant profile
    city: String,
    state: String,
    country: String,
    dateOfBirth: Date,
    gender: String,
    tenantType: String,
    bloodGroup: String,
    courseYear: String,
    officeOrCollegeName: String,
    instituteId: String,
    govtIdNumber: String,
    permanentAddress: String,
    currentAddress: String,
    nationality: String,
    motherTongue: String,
    isOccupied: { type: Boolean, default: false },
    guardianDetails: {
      fatherName: String,
      fatherContact: String,
      motherName: String,
      localGuardianName: String,
      localGuardianPhone: String,
      localGuardianAddress: String,
    },
    verificationDocuments: {
      idFrontImageUrl: { type: String, default: null },
      idBackImageUrl: { type: String, default: null },
      agreementUrl: { type: String, default: null },
    },
    documentsUploadedAt: Date,
    verifications: {
      rentingTerms: { type: verificationStep, default: () => ({}) },
      idVerification: { type: verificationStep, default: () => ({}) },
      backgroundCheck: { type: verificationStep, default: () => ({}) },
      policeVerification: { type: verificationStep, default: () => ({}) },
    },

    // owner / warden
    subscription: {
      plan: { type: String, enum: ["basic", "premium", "enterprise"] },
      startDate: Date,
      endDate: Date,
      status: { type: String, enum: ["active", "inactive", "expired"] },
      paymentStatus: { type: String, enum: ["paid", "unpaid"] },
    },
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", default: null },
    propertyIds: [{ type: Schema.Types.ObjectId, ref: "Property" }],
    propertyPermissions: [propertyPermission],
  },
  { timestamps: true, collection: "users" }
);

// Same indexes as the original database (email optional for tenants, phone required for everyone).
userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ phoneNumber: 1 }, { unique: true });
userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: import("mongoose").Types.ObjectId };
export const User: Model<InferSchemaType<typeof userSchema>> =
  models.User || model("User", userSchema);
