import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  image?: string;
  role: "donor" | "ngo" | "volunteer" | "admin";
  phone?: string;
  address?: string;
  city?: string;
  organizationName?: string;
  isVerified: boolean;
  emailVerified: boolean;
  emailVerifyToken?: string;
  emailVerifyExpires?: Date;
  vegPreference?: "veg" | "non-veg" | "both";
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name:  { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    image:    { type: String },
    role: {
      type: String,
      enum: ["donor", "ngo", "volunteer", "admin"],
      default: "donor",
    },
    phone:            { type: String },
    address:          { type: String },
    city:             { type: String, trim: true, lowercase: true },
    organizationName: { type: String },
    isVerified:       { type: Boolean, default: false },
    emailVerified:    { type: Boolean, default: false },
    emailVerifyToken:   { type: String, select: false },
    emailVerifyExpires: { type: Date,   select: false },
    vegPreference:    { type: String, enum: ["veg", "non-veg", "both"] },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
