import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICostItem {
  coachNo?: string; // Coach No
  d: string; // Description
  q: number; // Quantity
  r: number; // Rate
  isOnline?: boolean; // Online booking discount (-90 tk)
}

export interface IPrevItem {
  d: string; // Description
  r: number; // Amount
}

export interface IReport extends Document {
  uid: string;
  manager: string;
  date: string;
  shift: string;
  sheetTime: string;
  sheetTS: number;
  loc: string;
  sales: number;
  cash: number;
  due: number;
  cost: number;
  useable: number;
  deposit: number;
  costs: ICostItem[];
  prevAmounts: IPrevItem[];
  loanGiven?: IPrevItem[];
  noteData: Record<string, number>;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema: Schema = new Schema(
  {
    uid: { type: String, required: true, index: true },
    manager: { type: String, required: true },
    date: { type: String, required: true, index: true },
    shift: { type: String, default: 'Morning' },
    sheetTime: { type: String, default: '' },
    sheetTS: { type: Number, default: () => Date.now(), index: true },
    loc: { type: String, required: true },
    sales: { type: Number, default: 0 },
    cash: { type: Number, default: 0 },
    due: { type: Number, default: 0 },
    cost: { type: Number, default: 0 },
    useable: { type: Number, default: 0 },
    deposit: { type: Number, default: 0 },
    costs: [
      {
        coachNo: { type: String, default: '' },
        d: { type: String, default: '' },
        q: { type: Number, default: 0 },
        r: { type: Number, default: 0 },
        isOnline: { type: Boolean, default: false },
      },
    ],
    prevAmounts: [
      {
        d: { type: String, default: '' },
        r: { type: Number, default: 0 },
      },
    ],
    loanGiven: [
      {
        d: { type: String, default: '' },
        r: { type: Number, default: 0 },
      },
    ],
    noteData: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const Report: Model<IReport> =
  mongoose.models.Report || mongoose.model<IReport>('Report', ReportSchema);

export default Report;
