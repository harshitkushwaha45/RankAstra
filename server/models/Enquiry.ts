import mongoose, { Document, Schema } from 'mongoose';

export type PlanSlug = 'foundation' | 'edge' | 'pinnacle';
export type PreparationLevel = 'Beginner' | 'Prelims Stage' | 'Mains Stage' | 'Interview Stage' | 'Working Professional' | 'College Student';
export type PreferredLanguage = 'English' | 'Hindi' | 'Bilingual (Hindi & English)';
export type EnquiryStatus = 'new' | 'reviewed' | 'contacted' | 'archived';
export type SubmissionType = 'enquiry' | 'direct-enrollment';

export interface IEnquiry extends Document {
  submissionType: SubmissionType;
  transactionRef: string;
  amountInr: number;
  fullName: string;
  email: string;
  mobile: string;
  targetExam: string;
  targetAttemptYear: string;
  preparationLevel: PreparationLevel;
  preferredLanguage: PreferredLanguage;
  selectedPlan: PlanSlug;
  selectedPlanName: string;
  message: string;
  consentAccepted: boolean;
  sourcePage: string;
  submissionFingerprint: string;
  status: EnquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
      index: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    targetExam: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    targetAttemptYear: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    preparationLevel: {
      type: String,
      required: true,
      enum: ['Beginner', 'Prelims Stage', 'Mains Stage', 'Interview Stage', 'Working Professional', 'College Student'],
    },
    preferredLanguage: {
      type: String,
      required: true,
      enum: ['English', 'Hindi', 'Bilingual (Hindi & English)'],
    },
    selectedPlan: {
      type: String,
      required: true,
      enum: ['foundation', 'edge', 'pinnacle'],
      index: true,
    },
    selectedPlanName: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    consentAccepted: {
      type: Boolean,
      required: true,
      validate: {
        validator: (val: boolean) => val === true,
        message: 'Consent must be accepted before submitting an enquiry.',
      },
    },
    sourcePage: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'website',
    },
    submissionType: {
      type: String,
      enum: ['enquiry', 'direct-enrollment'],
      default: 'enquiry',
      index: true,
    },
    transactionRef: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 80,
      default: '',
      index: true,
    },
    amountInr: {
      type: Number,
      default: 0,
    },
    submissionFingerprint: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'contacted', 'archived'],
      default: 'new',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({ submissionFingerprint: 1, createdAt: -1 });

export const Enquiry = mongoose.model<IEnquiry>('Enquiry', enquirySchema);
