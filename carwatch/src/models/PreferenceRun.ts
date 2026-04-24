import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPreferenceAnswers {
  budget: { min: number; max: number };
  useCase: string[];
  bodyTypes: string[];
  fuel: string;
  featurePriorities: string[];
  dealBreakers: string[];
  aestheticChoices: string[];
}

export interface IPreferenceRun extends Document {
  userId: Types.ObjectId;
  answers: Partial<IPreferenceAnswers>;
  generatedShortlist: Types.ObjectId[];
  status: "in_progress" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const PreferenceAnswersSchema = new Schema<IPreferenceAnswers>(
  {
    budget: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
    },
    useCase: [{ type: String }],
    bodyTypes: [{ type: String }],
    fuel: { type: String },
    featurePriorities: [{ type: String }],
    dealBreakers: [{ type: String }],
    aestheticChoices: [{ type: String }],
  },
  { _id: false }
);

const PreferenceRunSchema = new Schema<IPreferenceRun>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true, ref: "User" },
    answers: { type: PreferenceAnswersSchema, default: {} },
    generatedShortlist: [{ type: Schema.Types.ObjectId, ref: "Vehicle" }],
    status: {
      type: String,
      enum: ["in_progress", "completed"],
      default: "in_progress",
    },
  },
  { timestamps: true }
);

const PreferenceRun: Model<IPreferenceRun> =
  mongoose.models.PreferenceRun ||
  mongoose.model<IPreferenceRun>("PreferenceRun", PreferenceRunSchema);

export default PreferenceRun;
