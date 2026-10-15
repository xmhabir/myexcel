import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  username?: string;
  email: string;
  password?: string;
  role: 'admin' | 'staff';
  counterLoc?: string;
  position?: string;
  status: 'On' | 'Off';
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    fullName: { type: String, required: true },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
    counterLoc: { type: String, default: '' },
    position: { type: String, default: 'Staff' },
    status: { type: String, enum: ['On', 'Off'], default: 'On' },
    photoURL: { type: String, default: '' },
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;

