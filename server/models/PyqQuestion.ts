import mongoose, { Document, Schema } from 'mongoose';

export interface IPyqLanguageContent {
  subject: string;
  topic: string;
  level: string;
  kind: string;
  revision: string;
  related: string;
  traps: string;
  stem: string;
  options: string[];
  why: string[];
  steps: string[];
  source: string;
  note: string;
  facts: string[];
  page: number;
  endPage: number;
  bookIndex: number;
  withdrawal?: string;
}

export interface IPyqQuestion extends Document {
  bookEdition: string;
  questionId: string;
  year: number;
  number: number;
  correct: number | null;
  scorable: boolean;
  flags: string[];
  figures: string[];
  hasTrick: boolean;
  isProposedFree: boolean;
  isApprovedFree: boolean;
  en: IPyqLanguageContent;
  hi: IPyqLanguageContent;
  createdAt: Date;
  updatedAt: Date;
}

const pyqLangSchema = new Schema<IPyqLanguageContent>(
  {
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    level: { type: String, required: true },
    kind: { type: String, default: '' },
    revision: { type: String, default: '' },
    related: { type: String, default: '' },
    traps: { type: String, default: '' },
    stem: { type: String, required: true },
    options: { type: [String], required: true },
    why: { type: [String], required: true },
    steps: { type: [String], default: [] },
    source: { type: String, required: true },
    note: { type: String, default: '' },
    facts: { type: [String], default: [] },
    page: { type: Number, required: true },
    endPage: { type: Number, required: true },
    bookIndex: { type: Number, required: true },
    withdrawal: { type: String, default: '' },
  },
  { _id: false }
);

const pyqQuestionSchema = new Schema<IPyqQuestion>(
  {
    bookEdition: { type: String, required: true, index: true },
    questionId: { type: String, required: true, trim: true },
    year: { type: Number, required: true, index: true },
    number: { type: Number, required: true },
    correct: { type: Number, default: null },
    scorable: { type: Boolean, required: true, index: true },
    flags: { type: [String], default: [] },
    figures: { type: [String], default: [] },
    hasTrick: { type: Boolean, default: false, index: true },
    isProposedFree: { type: Boolean, default: false, index: true },
    isApprovedFree: { type: Boolean, default: false, index: true },
    en: { type: pyqLangSchema, required: true },
    hi: { type: pyqLangSchema, required: true },
  },
  { timestamps: true }
);

pyqQuestionSchema.index({ bookEdition: 1, questionId: 1 }, { unique: true });
pyqQuestionSchema.index({ bookEdition: 1, 'en.subject': 1, 'en.topic': 1 });

export const PyqQuestion = mongoose.model<IPyqQuestion>('PyqQuestion', pyqQuestionSchema);
