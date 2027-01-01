import mongoose, { Document, Schema } from 'mongoose';

export type PyqRegistrationStatus = 'pending' | 'approved' | 'rejected' | 'revoked';

export interface IPyqRegistration extends Document {
  registrationRef: string;
  fullName: string;
  mobile: string;
  preferredLanguage: 'en' | 'hi';
  email: string;
  transactionRef: string;
  planTitle: string;
  planPriceInr: number;
  consentAccepted: boolean;
  status: PyqRegistrationStatus;
  accessCodeDigest: string | null;
  accessCodeLastFour: string;
  approvedAt: Date | null;
  revokedAt: Date | null;
  reviewNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const pyqRegistrationSchema = new Schema<IPyqRegistration>(
  {
    registrationRef: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    mobile: { type: String, required: true, trim: true, maxlength: 15, index: true },
    preferredLanguage: { type: String, enum: ['en', 'hi'], default: 'en' },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: '' },
    transactionRef: { type: String, required: true, trim: true, maxlength: 80, unique: true },
    planTitle: { type: String, default: 'UPSC PYQ Intelligence — Lifetime Access' },
    planPriceInr: { type: Number, default: 99 },
    consentAccepted: { type: Boolean, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'revoked'],
      default: 'pending',
      index: true,
    },
    accessCodeDigest: { type: String, default: null, index: true },
    accessCodeLastFour: { type: String, default: '' },
    approvedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    reviewNote: { type: String, default: '', maxlength: 300 },
  },
  { timestamps: true }
);

export const PyqRegistration = mongoose.model<IPyqRegistration>(
  'PyqRegistration',
  pyqRegistrationSchema
);
