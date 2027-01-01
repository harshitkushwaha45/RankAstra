import { StoreCategory, StoreProduct } from '@/types';
import upiQrPng from '@/assets/upi-qr.png';
import upiQrWebp from '@/assets/upi-qr.webp';

/**
 * ============================================================================
 * RANKASTRA CENTRAL PRODUCT & NATIVE PYQ CONFIGURATION
 * ----------------------------------------------------------------------------
 * Edit this file to manage:
 *   1. Native UPSC PYQ Intelligence routes (/pyq/free, /pyq/register, /pyq/practice)
 *   2. UPI payment / manual verification display settings (driven by env vars)
 *   3. Books, Test Series & Practice Products in the Store catalogue
 * ============================================================================
 */

const cleanEnv = (value: string | undefined): string => (value || '').trim();

export const PYQ_ROUTES = {
  landing: '/pyq',
  freeSample: '/pyq/free',
  register: '/pyq/register',
  fullPractice: '/pyq/practice',
  admin: '/pyq/admin',
};

export const PYQ_PAYMENT_CONFIG = {
  paymentsEnabled: cleanEnv(import.meta.env.VITE_PAYMENTS_ENABLED).toLowerCase() === 'true',
  upiId: cleanEnv(import.meta.env.VITE_PYQ_UPI_ID) || 'mastergland-3@okhdfcbank',
  upiQrImageUrl: cleanEnv(import.meta.env.VITE_PYQ_UPI_QR_URL) || upiQrPng,
  upiQrWebpUrl: cleanEnv(import.meta.env.VITE_PYQ_UPI_QR_URL) ? '' : upiQrWebp,
  beneficiaryName: cleanEnv(import.meta.env.VITE_PYQ_UPI_NAME) || 'Piyush Maurya',
  priceInr: 99,
};

export const PYQ_PRODUCT_DETAILS = {
  slug: 'upsc-pyq-intelligence',
  badge: 'UPSC Prelims · GS Paper I',
  title: 'UPSC PYQ Intelligence',
  preparedBy: 'Dr. Piyush Kumar Maurya, Founder, RankAstra',
  coverage: '3,657 UPSC Prelims GS Paper I questions from 1995 to 2026',
  languages: 'English and हिन्दी',
  practice: 'Subject-wise and topic-wise',
  explanations: 'Why each option is right or wrong, with elimination techniques',
  freeSample: '300 questions',
  fullAccess: '₹99 once for lifetime access to the complete set, including the sample',
  priceInr: 99,
  shortDescription:
    'Practise 3,657 UPSC Prelims questions by subject and topic in English or हिन्दी, with clear explanations and elimination techniques.',
  rows: [
    { label: 'Product', value: 'UPSC PYQ Intelligence' },
    { label: 'Prepared by', value: 'Dr. Piyush Kumar Maurya, Founder, RankAstra' },
    { label: 'Coverage', value: '3,657 UPSC Prelims GS Paper I questions from 1995 to 2026' },
    { label: 'Languages', value: 'English and हिन्दी' },
    { label: 'Practice', value: 'Subject-wise and topic-wise' },
    {
      label: 'Explanations',
      value: 'Why each option is right or wrong, with elimination techniques',
    },
    { label: 'Free sample', value: '300 questions' },
    {
      label: 'Full access',
      value: '₹99 once for lifetime access to the complete set, including the sample',
    },
  ],
};

export const STORE_CATEGORIES: ('All' | StoreCategory)[] = [
  'All',
  'Books',
  'Test Series',
  'PYQ Intelligence',
];

/**
 * Editable Store Catalogue.
 * Add verified Books (Printed Book / E-Book) or Test Series items here with
 * real pricing, language, format, availability and delivery/access notes.
 * Never add placeholder or unverified items.
 */
export const STORE_PRODUCTS: StoreProduct[] = [
  {
    slug: PYQ_PRODUCT_DETAILS.slug,
    title: PYQ_PRODUCT_DETAILS.title,
    category: 'PYQ Intelligence',
    format: 'Interactive Bilingual Web Practice',
    description: PYQ_PRODUCT_DETAILS.shortDescription,
    coverSubtitle: '1995 – 2026 · 3,657 GS Paper I Questions',
    language: PYQ_PRODUCT_DETAILS.languages,
    priceInr: PYQ_PRODUCT_DETAILS.priceInr,
    priceLabel: '₹99 once · Lifetime access (300 questions free)',
    availability: 'Available',
    deliveryOrAccessInstructions:
      'Try 300 questions immediately on /pyq/free, or register on /pyq/register for verified lifetime access to all 3,657 bilingual questions (1995–2026).',
    preparedBy: PYQ_PRODUCT_DETAILS.preparedBy,
    highlights: [
      PYQ_PRODUCT_DETAILS.coverage,
      `${PYQ_PRODUCT_DETAILS.practice} question practice`,
      PYQ_PRODUCT_DETAILS.explanations,
      `Free sample: ${PYQ_PRODUCT_DETAILS.freeSample}`,
      `Full access: ${PYQ_PRODUCT_DETAILS.fullAccess}`,
    ],
    isPyqFlagship: true,
  },
];

export const getStoreProductBySlug = (slug: string): StoreProduct | undefined =>
  STORE_PRODUCTS.find((item) => item.slug === slug);
