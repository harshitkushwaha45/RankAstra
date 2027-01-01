import mongoose, { Document, Schema } from 'mongoose';

export const ARTICLE_CATEGORIES = [
  'Daily Current Affairs',
  'Weekly Current Affairs',
  'Monthly Current Affairs',
  'Prelims Focus',
  'Mains Focus',
  'Editorial Analysis',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export interface IArticle extends Document {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  keyTakeaways: string[];
  examPaperRelevance: string;
  category: ArticleCategory;
  tags: string[];
  publishedAt: Date;
  readingTimeMinutes: number;
  pdfUrl?: string;
  isSample: boolean;
  isPublished: boolean;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticle>(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    content: { type: [String], required: true },
    keyTakeaways: { type: [String], default: [] },
    examPaperRelevance: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ARTICLE_CATEGORIES,
      index: true,
    },
    tags: { type: [String], default: [] },
    publishedAt: { type: Date, required: true, index: true },
    readingTimeMinutes: { type: Number, required: true, min: 1 },
    pdfUrl: { type: String, trim: true, default: '' },
    isSample: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true, index: true },
    authorName: { type: String, default: 'RankAstra Academic Desk', trim: true },
  },
  { timestamps: true }
);

articleSchema.index({ title: 'text', excerpt: 'text', tags: 'text' });

export const Article = mongoose.model<IArticle>('Article', articleSchema);
