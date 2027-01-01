import mongoose, { Document, Schema } from 'mongoose';

export interface IMentorshipPlan extends Document {
  slug: 'foundation' | 'edge' | 'pinnacle';
  name: string;
  shortName: string;
  subtitle: string;
  priceInr: number;
  billingPeriod: 'month' | '6-months';
  billingLabel: string;
  features: string[];
  bestFor: string;
  ctaLabel: string;
  themeVariant: 'light' | 'ivory-gold' | 'navy-gold';
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const mentorshipPlanSchema = new Schema<IMentorshipPlan>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      enum: ['foundation', 'edge', 'pinnacle'],
    },
    name: { type: String, required: true, trim: true },
    shortName: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    priceInr: { type: Number, required: true, min: 0 },
    billingPeriod: {
      type: String,
      required: true,
      enum: ['month', '6-months'],
    },
    billingLabel: { type: String, required: true, trim: true },
    features: { type: [String], required: true },
    bestFor: { type: String, required: true, trim: true },
    ctaLabel: { type: String, required: true, trim: true },
    themeVariant: {
      type: String,
      required: true,
      enum: ['light', 'ivory-gold', 'navy-gold'],
    },
    sortOrder: { type: Number, required: true, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const MentorshipPlan = mongoose.model<IMentorshipPlan>('MentorshipPlan', mentorshipPlanSchema);
