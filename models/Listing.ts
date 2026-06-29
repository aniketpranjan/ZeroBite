import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ListingStatus =
  | "available"
  | "claimed"      // NGO has claimed (awaiting pickup)
  | "reserved"     // Volunteer has reserved for pickup
  | "picked_up"    // Volunteer has collected from donor
  | "delivered"    // Volunteer delivered to NGO/receiver
  | "completed"    // Fully distributed
  | "expired";
export type FoodCategory =
  | "cooked"
  | "raw"
  | "packaged"
  | "dairy"
  | "bakery"
  | "fruits_vegetables"
  | "other";

export interface IAIAnalysis {
  freshnessPercentage: number;
  estimatedSafeHours:  number;
  confidenceScore:     number;
  storageRecommendation: string;
  visibleSpoilage:     boolean;
  allergens:           string[];
  analyzedAt:          Date;
}

export interface IListing extends Document {
  _id: Types.ObjectId;
  title: string;
  description: string;
  category: FoodCategory;
  isVeg: boolean;
  quantity: number;
  numberOfMeals: number;
  unit: string;
  expiresAt: Date;
  pickupStartTime?: Date;
  pickupEndTime?: Date;
  pickupAddress: string;
  city: string;
  lat?: number;
  lng?: number;
  images: string[];
  status: ListingStatus;
  donorId: Types.ObjectId;
  donorName: string;
  claimedBy?: Types.ObjectId;   // NGO that claimed
  volunteerId?: Types.ObjectId; // Volunteer assigned
  claimedAt?: Date;
  completedAt?: Date;
  notes?: string;
  aiAnalysis?: IAIAnalysis;
  eventId?: Types.ObjectId;     // linked campus event
  createdAt: Date;
  updatedAt: Date;
}

const ListingSchema = new Schema<IListing>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    category: {
      type: String,
      enum: ["cooked", "raw", "packaged", "dairy", "bakery", "fruits_vegetables", "other"],
      required: true,
    },
    quantity: { type: Number, required: true, min: 0.1 },
    unit: { type: String, required: true, default: "kg" },
    expiresAt: { type: Date, required: true },
    pickupAddress: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, lowercase: true },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ["available", "claimed", "reserved", "picked_up", "delivered", "completed", "expired"],
      default: "available",
      index: true,
    },
    donorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    donorName: { type: String, required: true },
    claimedBy:   { type: Schema.Types.ObjectId, ref: "User" },
    volunteerId: { type: Schema.Types.ObjectId, ref: "User" },
    claimedAt:   { type: Date },
    completedAt: { type: Date },
    notes:       { type: String, trim: true, maxlength: 300 },
    isVeg:         { type: Boolean, default: true },
    numberOfMeals: { type: Number, default: 0 },
    pickupStartTime: { type: Date },
    pickupEndTime:   { type: Date },
    lat: { type: Number },
    lng: { type: Number },
    eventId: { type: Schema.Types.ObjectId, ref: "Event" },
    aiAnalysis: {
      freshnessPercentage:    { type: Number },
      estimatedSafeHours:     { type: Number },
      confidenceScore:        { type: Number },
      storageRecommendation:  { type: String },
      visibleSpoilage:        { type: Boolean },
      allergens:              [{ type: String }],
      analyzedAt:             { type: Date },
    },
  },
  { timestamps: true }
);

// Compound index for efficient availability queries
ListingSchema.index({ status: 1, city: 1, expiresAt: 1 });
ListingSchema.index({ donorId: 1, status: 1 });

const Listing: Model<IListing> =
  mongoose.models.Listing || mongoose.model<IListing>("Listing", ListingSchema);

export default Listing;
