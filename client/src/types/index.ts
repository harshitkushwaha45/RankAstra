export type PlanSlug = 'foundation' | 'edge' | 'pinnacle';

export interface MentorshipPlanData {
  _id?: string;
  slug: PlanSlug;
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
}

export type ArticleCategory =
  | 'Daily Current Affairs'
  | 'Weekly Current Affairs'
  | 'Monthly Current Affairs'
  | 'Prelims Focus'
  | 'Mains Focus'
  | 'Editorial Analysis';

export interface ArticleData {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  keyTakeaways: string[];
  examPaperRelevance: string;
  category: ArticleCategory;
  tags: string[];
  publishedAt: string;
  readingTimeMinutes: number;
  pdfUrl?: string;
  isSample: boolean;
  authorName: string;
}

export type ResourceCategory =
  | 'UPSC Syllabus'
  | 'Previous Year Questions'
  | 'Recommended Booklists'
  | 'NCERT Preparation'
  | 'Answer Writing Practice'
  | 'Preparation Strategies'
  | 'Study Timetables'
  | 'Revision Notes';

export interface StudyResourceData {
  _id: string;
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
  sortOrder: number;
}

export interface TestimonialData {
  _id: string;
  studentName: string;
  preparationStage: string;
  feedback: string;
  photoUrl?: string;
}

export interface EnquiryResponseData {
  referenceId: string;
  submissionType?: 'enquiry' | 'direct-enrollment';
  transactionRef?: string;
  amountInr?: number;
  fullName: string;
  selectedPlan: PlanSlug;
  selectedPlanName: string;
  submittedAt: string;
}

export interface ApiErrorShape {
  success: false;
  code?: string;
  message: string;
  errors?: Record<string, string>;
}

export type StoreCategory = 'Books' | 'Test Series' | 'PYQ Intelligence';

export type StoreProductFormat =
  | 'Printed Book'
  | 'E-Book'
  | 'Individual Test'
  | 'Test Series'
  | 'Interactive Bilingual Web Practice';

export type StoreAvailability = 'Available' | 'Enquiry Only' | 'Coming Soon';

export interface StoreProduct {
  slug: string;
  title: string;
  category: StoreCategory;
  format: StoreProductFormat;
  description: string;
  coverImage?: string;
  coverSubtitle?: string;
  language: string;
  priceInr: number;
  priceLabel: string;
  availability: StoreAvailability;
  deliveryOrAccessInstructions: string;
  approvedPurchaseUrl?: string;
  preparedBy?: string;
  highlights?: string[];
  isPyqFlagship?: boolean;
}

export type PyqLanguage = 'en' | 'hi';
export type PyqConfidence = 'sure' | 'fair' | 'unsure' | 'guess';
export type PyqTier = 'free' | 'full';

export interface PyqOverviewStats {
  totalBilingual: number;
  scorableCount: number;
  reviewOnlyCount: number;
  freeSampleCount: number;
  freeSampleAvailable: boolean;
  paymentsEnabled: boolean;
}

export interface PyqSessionStatus {
  active: boolean;
  scope?: 'full';
  studentName?: string;
  preferredLanguage?: PyqLanguage;
}

export interface PyqIndexItem {
  id: string;
  year: number;
  number: number;
  en: { subject: string; topic: string };
  hi: { subject: string; topic: string };
  scorable: boolean;
  figure: boolean;
  trick: boolean;
}

export interface PyqStemLang {
  subject: string;
  topic: string;
  level: string;
  stem: string;
  options: string[];
  page: number | null;
  endPage: number | null;
}

export interface PyqQuestionStem {
  id: string;
  year: number;
  number: number;
  scorable: boolean;
  flags: string[];
  figures: string[];
  en: PyqStemLang;
  hi: PyqStemLang;
}

export interface PyqReviewLang {
  source: string;
  kind: string;
  why: string[];
  steps: string[];
  revision: string;
  related: string;
  traps: string;
  facts: string[];
  note: string;
  withdrawal?: string;
}

export interface PyqAnswerResponse {
  id: string;
  year: number;
  number: number;
  correct: number | null;
  scored: boolean;
  right: boolean;
  en: PyqReviewLang;
  hi: PyqReviewLang;
}

export interface PyqRegistrationPayload {
  fullName: string;
  mobile: string;
  preferredLanguage: PyqLanguage;
  email?: string;
  transactionRef: string;
  consentAccepted: boolean;
}

export interface PyqRegistrationResponse {
  registrationRef: string;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  paymentsEnabled: boolean;
}

export interface PyqAdminRegistrationItem {
  id: string;
  registrationRef: string;
  fullName: string;
  mobile: string;
  email?: string;
  preferredLanguage: PyqLanguage;
  transactionRef: string;
  amountInr: number;
  status: 'pending' | 'approved' | 'rejected' | 'revoked';
  codePrefix?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface PyqAdminOverview {
  stats: {
    pending: number;
    approved: number;
    rejected: number;
    revoked: number;
    activeSessions: number;
  };
  paymentsEnabled: boolean;
  registrations: PyqAdminRegistrationItem[];
}

export interface AdminArticleSummary {
  _id: string;
  slug: string;
  title: string;
  category: ArticleCategory;
  examPaperRelevance: string;
  publishedAt: string;
  readingTimeMinutes: number;
  isSample: boolean;
  isPublished: boolean;
  authorName: string;
}

export interface AdminArticlePayload {
  title: string;
  category: ArticleCategory;
  examPaperRelevance?: string;
  excerpt: string;
  body: string;
  keyTakeawaysText?: string;
  tagsText?: string;
  authorName?: string;
  publishedAt?: string;
  pdfUrl?: string;
}

export interface AdminEnquiryItem {
  id: string;
  referenceId: string;
  submissionType: 'enquiry' | 'direct-enrollment';
  transactionRef: string;
  amountInr: number;
  fullName: string;
  email: string;
  mobile: string;
  targetExam: string;
  targetAttemptYear: string;
  preparationLevel: string;
  preferredLanguage: string;
  selectedPlan: PlanSlug;
  selectedPlanName: string;
  message: string;
  status: 'new' | 'reviewed' | 'contacted' | 'archived';
  createdAt: string;
}

export interface AdminEnquiriesOverview {
  stats: {
    paidCount: number;
    enquiryCount: number;
    totalCount: number;
  };
  enquiries: AdminEnquiryItem[];
}
