import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAttendance extends Document {
  uid: string;
  name: string;
  date: string;
  time: string;
  timestamp: number;
  latitude?: number;
  longitude?: number;
  counterLoc?: string;
}

const AttendanceSchema: Schema = new Schema(
  {
    uid: { type: String, required: true, index: true },
    name: { type: String, required: true },
    date: { type: String, required: true, index: true },
    time: { type: String, required: true },
    timestamp: { type: Number, default: () => Date.now(), index: true },
    latitude: { type: Number },
    longitude: { type: Number },
    counterLoc: { type: String, default: '' },
  },
  { timestamps: true }
);

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);

export default Attendance;
