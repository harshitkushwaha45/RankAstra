import mongoose, { Document, Schema } from 'mongoose';

export const RESOURCE_CATEGORIES = [
  'UPSC Syllabus',
  'Previous Year Questions',
  'Recommended Booklists',
  'NCERT Preparation',
  'Answer Writing Practice',
  'Preparation Strategies',
  'Study Timetables',
  'Revision Notes',
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export interface IStudyResource extends Document {
  slug: string;
  title: string;
  description: string;
  category: ResourceCategory;
  examRelevance: string;
  formatLabel: string;
  fileSizeLabel: string;
  downloadUrl?: string;
  previewHighlights: string[];
  isSample: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const studyResourceSchema = new Schema<IStudyResource>(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: RESOURCE_CATEGORIES,
      index: true,
    },
    examRelevance: { type: String, required: true, trim: true },
    formatLabel: { type: String, required: true, trim: true, default: 'PDF Guide' },
    fileSizeLabel: { type: String, trim: true, default: 'Sample Document' },
    downloadUrl: { type: String, trim: true, default: '' },
    previewHighlights: { type: [String], default: [] },
    isSample: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 1 },
  },
  { timestamps: true }
);

studyResourceSchema.index({ title: 'text', description: 'text', examRelevance: 'text' });

export const StudyResource = mongoose.model<IStudyResource>('StudyResource', studyResourceSchema);
