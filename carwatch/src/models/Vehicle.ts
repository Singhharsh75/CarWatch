import mongoose, { Schema, Document, Model } from "mongoose";

export interface IVehicleSpecs {
  engine: string;
  power: string;
  torque: string;
  mileage: string;
  bootSpace: number;
  seats: number;
  safetyRating: number; // NCAP stars (0–5)
  features: string[];
}

export interface IVehicle extends Document {
  make: string;
  /** Vehicle model name — stored as `modelName` in DB to avoid Mongoose Document.model() conflict */
  modelName: string;
  variant: string;
  year: number;
  bodyType: string;
  fuelType: string;
  transmission: string;
  priceExShowroom: number;
  specs: IVehicleSpecs;
  images: string[];
  pros: string[];
  cons: string[];
  tags: string[];
  isActive: boolean;
}

const VehicleSpecsSchema = new Schema<IVehicleSpecs>(
  {
    engine: { type: String },
    power: { type: String },
    torque: { type: String },
    mileage: { type: String },
    bootSpace: { type: Number },
    seats: { type: Number },
    safetyRating: { type: Number, min: 0, max: 5 },
    features: [{ type: String }],
  },
  { _id: false }
);

const VehicleSchema = new Schema<IVehicle>(
  {
    make: { type: String, required: true, index: true },
    modelName: { type: String, required: true, index: true },
    variant: { type: String, required: true },
    year: { type: Number, required: true },
    bodyType: { type: String, required: true, index: true },
    fuelType: { type: String, required: true, index: true },
    transmission: { type: String, required: true },
    priceExShowroom: { type: Number, required: true, index: true },
    specs: { type: VehicleSpecsSchema, default: {} },
    images: [{ type: String }],
    pros: [{ type: String }],
    cons: [{ type: String }],
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Compound index for common recommendation filter patterns
VehicleSchema.index({ priceExShowroom: 1, bodyType: 1, fuelType: 1 });
VehicleSchema.index({ isActive: 1, priceExShowroom: 1 });

const Vehicle: Model<IVehicle> =
  mongoose.models.Vehicle || mongoose.model<IVehicle>("Vehicle", VehicleSchema);

export default Vehicle;
