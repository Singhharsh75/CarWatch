import mongoose, { Schema, Document, Model, Types } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface IShortlist extends Document {
  userId: Types.ObjectId;
  name: string;
  vehicles: Types.ObjectId[];
  shareToken: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const ShortlistSchema = new Schema<IShortlist>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true, ref: "User" },
    name: { type: String, default: "My Shortlist" },
    vehicles: [{ type: Schema.Types.ObjectId, ref: "Vehicle" }],
    shareToken: { type: String, unique: true, sparse: true, default: null },
  },
  { timestamps: true }
);

ShortlistSchema.index({ shareToken: 1 }, { sparse: true });

// Helper: generate a share token (UUIDv4 — cryptographically random per OWASP A01)
ShortlistSchema.methods.generateShareToken = function () {
  this.shareToken = uuidv4();
  return this.shareToken;
};

const Shortlist: Model<IShortlist> =
  mongoose.models.Shortlist || mongoose.model<IShortlist>("Shortlist", ShortlistSchema);

export default Shortlist;
