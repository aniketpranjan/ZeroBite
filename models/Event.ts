import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type EventStatus = "upcoming" | "active" | "ended" | "cancelled";

export interface IEvent extends Document {
  _id:          Types.ObjectId;
  title:        string;
  description:  string;
  location:     string;
  city:         string;
  organizerId:  Types.ObjectId;
  organizerName:string;
  startTime:    Date;
  endTime:      Date;
  status:       EventStatus;
  reminderSent: boolean;        // whether post-event surplus reminder was sent
  listingId?:   Types.ObjectId; // if organizer listed surplus food
  attendees?:   number;
  createdAt:    Date;
  updatedAt:    Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title:        { type: String, required: true, trim: true, maxlength: 120 },
    description:  { type: String, trim: true, maxlength: 500 },
    location:     { type: String, required: true, trim: true },
    city:         { type: String, required: true, trim: true, lowercase: true },
    organizerId:  { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    organizerName:{ type: String, required: true },
    startTime:    { type: Date, required: true },
    endTime:      { type: Date, required: true },
    status:       { type: String, enum: ["upcoming","active","ended","cancelled"], default: "upcoming", index: true },
    reminderSent: { type: Boolean, default: false },
    listingId:    { type: Schema.Types.ObjectId, ref: "Listing" },
    attendees:    { type: Number, default: 0 },
  },
  { timestamps: true }
);

EventSchema.index({ endTime: 1, status: 1 });

const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

export default Event;
