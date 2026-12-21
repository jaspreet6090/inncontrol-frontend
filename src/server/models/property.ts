import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const propertySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    description: String,
    address: String,
    pincode: String,
    city: String,
    location: { type: String, default: "" },
    totalFloors: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "pending", "suspended", "rejected"], default: "pending" },
    type: { type: String, default: "Hostel" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    maintenance: {
      isOngoing: { type: Boolean, default: false },
      description: String,
      startDate: Date,
      endDate: Date,
    },
  },
  { timestamps: true, collection: "properties" }
);
propertySchema.index({ createdBy: 1 });

const floorSchema = new Schema(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    floorNumber: { type: Number, required: true },
    floorName: { type: String, default: "" },
    totalRooms: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "floors" }
);
floorSchema.index({ propertyId: 1, floorNumber: 1 });

const roomSchema = new Schema(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true },
    floorId: { type: Schema.Types.ObjectId, ref: "Floor", required: true },
    roomNumber: { type: String, required: true, trim: true },
    totalBeds: { type: Number, required: true, min: 1 },
    roomSortIndex: { type: Number, default: 0 },
    rentType: { type: String, enum: ["shared", "private"], default: "shared" },
    billingCycle: { type: Number, default: 0 },
    occupancyStatus: { type: Number, default: 0 },
    isUnderMaintenance: { type: Boolean, default: false },
    depositAmount: { type: Number, default: 0 },
    sharedRentPerBed: { type: Number, default: 0 },
    privateRoomRent: { type: Number, default: 0 },
    availableBeds: { type: Number, default: 0 },
    // Stored as ObjectIds in the original data; newer clients may send names. Mixed keeps both.
    amenities: [{ type: Schema.Types.Mixed }],
    isActive: { type: Boolean, default: true },
    images: [{ _id: false, url: String, label: String }],
  },
  { timestamps: true, collection: "rooms" }
);
roomSchema.index({ floorId: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ roomSortIndex: 1 });

const bedSchema = new Schema(
  {
    floorId: { type: Schema.Types.ObjectId, ref: "Floor", required: true },
    roomId: { type: Schema.Types.ObjectId, ref: "Room", required: true },
    bedNumber: { type: String, required: true },
    rentStatus: { type: String, enum: ["available", "occupied"], default: "available" },
  },
  { timestamps: true, collection: "beds" }
);
bedSchema.index({ roomId: 1, rentStatus: 1 });

const amenitySchema = new Schema(
  { name: String, icon: String, description: String },
  { collection: "amenities" }
);

export const Property: Model<InferSchemaType<typeof propertySchema>> =
  models.Property || model("Property", propertySchema);
export const Floor: Model<InferSchemaType<typeof floorSchema>> = models.Floor || model("Floor", floorSchema);
export const Room: Model<InferSchemaType<typeof roomSchema>> = models.Room || model("Room", roomSchema);
export const Bed: Model<InferSchemaType<typeof bedSchema>> = models.Bed || model("Bed", bedSchema);
export const Amenity: Model<InferSchemaType<typeof amenitySchema>> =
  models.Amenity || model("Amenity", amenitySchema);
