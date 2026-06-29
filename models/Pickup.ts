import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type PickupStatus =
  | "reserved"
  | "picked_up"
  | "delivered"
  | "cancelled";

export interface IPickup extends Document {
  _id: Types.ObjectId;
  listingId:         Types.ObjectId;
  listingTitle:      string;
  donorId:           Types.ObjectId;
  donorName:         string;
  volunteerId:       Types.ObjectId;
  volunteerName:     string;
  receiverId?:       Types.ObjectId;
  // NGO that claimed — delivery destination
  ngoId?:            Types.ObjectId;
  ngoName?:          string;
  ngoAddress?:       string;  // where to deliver
  ngoCity?:          string;
  ngoPhone?:         string;
  status:            PickupStatus;

  // ── Pickup OTP (Donor → Volunteer) ─────────────────────────────────────────
  // Donor verbally tells their OTP to the volunteer to confirm pickup.
  pickupToken:         string;    // 6-char token shown on email
  otpCode:             string;    // SHA-256 hash (for verification)
  otpVerified:         boolean;

  // ── Delivery OTP (NGO → Volunteer) ─────────────────────────────────────────
  // NGO receives this OTP and tells it to the volunteer at doorstep.
  // deliveryOtpCode   = SHA-256 hash  → used to verify what volunteer enters
  // deliveryOtpPlain  = plain 6-digit → ONLY shown to NGO, never to volunteer
  deliveryOtpCode:     string;
  deliveryOtpPlain:    string;    // select: false — never returned by default
  deliveryOtpVerified: boolean;

  qrData:       string;
  scheduledAt?: Date;
  pickedUpAt?:  Date;
  deliveredAt?: Date;
  notes?:       string;
  createdAt:    Date;
  updatedAt:    Date;
}

const PickupSchema = new Schema<IPickup>(
  {
    listingId:    { type: Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
    listingTitle: { type: String, required: true },
    donorId:      { type: Schema.Types.ObjectId, ref: "User",    required: true },
    donorName:    { type: String, required: true },
    volunteerId:  { type: Schema.Types.ObjectId, ref: "User",    required: true, index: true },
    volunteerName:{ type: String, required: true },
    receiverId:   { type: Schema.Types.ObjectId, ref: "User" },
    ngoId:        { type: Schema.Types.ObjectId, ref: "User" },
    ngoName:      { type: String },
    ngoAddress:   { type: String },
    ngoCity:      { type: String },
    ngoPhone:     { type: String },
    status: {
      type: String,
      enum: ["reserved", "picked_up", "delivered", "cancelled"],
      default: "reserved",
      index: true,
    },
    pickupToken:         { type: String, required: true, unique: true },
    otpCode:             { type: String, required: true, select: false },
    otpVerified:         { type: Boolean, default: false },
    deliveryOtpCode:     { type: String, required: true, select: false },
    deliveryOtpPlain:    { type: String, required: true, select: false }, // NGO only
    deliveryOtpVerified: { type: Boolean, default: false },
    qrData:      { type: String, required: true },
    scheduledAt: { type: Date },
    pickedUpAt:  { type: Date },
    deliveredAt: { type: Date },
    notes:       { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

const Pickup: Model<IPickup> =
  mongoose.models.Pickup || mongoose.model<IPickup>("Pickup", PickupSchema);

export default Pickup;
