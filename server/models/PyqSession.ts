import mongoose, { Document, Schema } from 'mongoose';

export interface IPyqSession extends Document {
  tokenDigest: string;
  registrationId: mongoose.Types.ObjectId;
  registrationRef: string;
  studentName: string;
  preferredLanguage: 'en' | 'hi';
  revoked: boolean;
  expiresAt: Date;
  lastActiveAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const pyqSessionSchema = new Schema<IPyqSession>(
  {
    tokenDigest: { type: String, required: true, unique: true, index: true },
    registrationId: {
      type: Schema.Types.ObjectId,
      ref: 'PyqRegistration',
      required: true,
      index: true,
    },
    registrationRef: { type: String, required: true },
    studentName: { type: String, required: true },
    preferredLanguage: { type: String, enum: ['en', 'hi'], default: 'en' },
    revoked: { type: Boolean, default: false, index: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const PyqSession = mongoose.model<IPyqSession>('PyqSession', pyqSessionSchema);
