import mongoose, { Document, Schema } from 'mongoose';

export interface IPyqArchiveQuestion extends Document {
  bookEdition: string;
  questionId: string;
  year: number;
  number: number;
  correct: number | null;
  scorable: boolean;
  flags: string[];
  figures: string[];
  en: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const pyqArchiveQuestionSchema = new Schema<IPyqArchiveQuestion>(
  {
    bookEdition: { type: String, required: true, index: true },
    questionId: { type: String, required: true, trim: true },
    year: { type: Number, required: true, index: true },
    number: { type: Number, required: true },
    correct: { type: Number, default: null },
    scorable: { type: Boolean, default: false },
    flags: { type: [String], default: [] },
    figures: { type: [String], default: [] },
    en: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

pyqArchiveQuestionSchema.index({ bookEdition: 1, questionId: 1 }, { unique: true });

export const PyqArchiveQuestion = mongoose.model<IPyqArchiveQuestion>(
  'PyqArchiveQuestion',
  pyqArchiveQuestionSchema
);
