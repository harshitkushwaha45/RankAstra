import mongoose, { Document, Schema } from 'mongoose';

export interface ITestimonial extends Document {
  studentName: string;
  preparationStage: string;
  feedback: string;
  photoUrl?: string;
  isVerified: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const testimonialSchema = new Schema<ITestimonial>(
  {
    studentName: { type: String, required: true, trim: true, maxlength: 100 },
    preparationStage: { type: String, required: true, trim: true, maxlength: 120 },
    feedback: { type: String, required: true, trim: true, maxlength: 800 },
    photoUrl: { type: String, trim: true, default: '' },
    isVerified: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false, index: true },
    sortOrder: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const Testimonial = mongoose.model<ITestimonial>('Testimonial', testimonialSchema);
