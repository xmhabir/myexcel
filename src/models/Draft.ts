import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDraft extends Document {
  uid: string;
  date: string;
  loc: string;
  shift: string;
  sales: string;
  cash?: string;
  costs: Array<{ coachNo?: string; d: string; q: string; r: string }>;
  prevAmounts: Array<{ d: string; r: string }>;
  loanGiven?: Array<{ d: string; r: string }>;
  noteData: Record<string, string>;
  updatedAt: Date;
}

const DraftSchema: Schema = new Schema(
  {
    uid: { type: String, required: true, unique: true },
    date: { type: String, default: '' },
    loc: { type: String, default: '' },
    shift: { type: String, default: 'Morning' },
    sales: { type: String, default: '' },
    cash: { type: String, default: '' },
    costs: { type: Array, default: [] },
    prevAmounts: { type: Array, default: [] },
    loanGiven: { type: Array, default: [] },
    noteData: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const Draft: Model<IDraft> =
  mongoose.models.Draft || mongoose.model<IDraft>('Draft', DraftSchema);

export default Draft;
