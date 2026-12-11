import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICoach extends Document {
  coachNo: string;
  startingPoint: string;
  endingPoint: string;
  departure: string;
  description: string;
  rate: number;
  createdAt: Date;
  updatedAt: Date;
}

const CoachSchema: Schema = new Schema(
  {
    coachNo: { type: String, required: true, unique: true, trim: true },
    startingPoint: { type: String, required: true, trim: true },
    endingPoint: { type: String, required: true, trim: true },
    departure: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    rate: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

const Coach: Model<ICoach> =
  mongoose.models.Coach || mongoose.model<ICoach>('Coach', CoachSchema);

export default Coach;
