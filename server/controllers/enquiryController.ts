import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { Enquiry } from '../models/Enquiry.js';
import { AppError } from '../middleware/errorHandler.js';

const PLAN_LABELS: Record<'foundation' | 'edge' | 'pinnacle', string> = {
  foundation: 'RankAstra Foundation (₹999 / Month)',
  edge: 'RankAstra Edge (₹2,499 / Month)',
  pinnacle: 'RankAstra Pinnacle (₹14,999 / 6 Months)',
};

export const enquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Full name cannot exceed 100 characters.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email address is too long.'),
  mobile: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 13;
    }, 'Please enter a valid 10-digit mobile number (with optional country code).'),
  targetExam: z
    .string()
    .trim()
    .min(2, 'Please specify your target examination.')
    .max(100, 'Target examination must be under 100 characters.'),
  targetAttemptYear: z
    .string()
    .trim()
    .regex(/^(202[5-9]|203[0-5]|Undecided)$/, 'Please select a valid target attempt year.'),
  preparationLevel: z.enum(
    ['Beginner', 'Prelims Stage', 'Mains Stage', 'Interview Stage', 'Working Professional', 'College Student'],
    { errorMap: () => ({ message: 'Please select your current preparation level.' }) }
  ),
  preferredLanguage: z.enum(['English', 'Hindi', 'Bilingual (Hindi & English)'], {
    errorMap: () => ({ message: 'Please select your preferred mentorship language.' }),
  }),
  selectedPlan: z.enum(['foundation', 'edge', 'pinnacle'], {
    errorMap: () => ({ message: 'Please select a valid mentorship plan.' }),
  }),
  message: z
    .string()
    .trim()
    .max(1500, 'Message cannot exceed 1500 characters.')
    .optional()
    .default(''),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm your consent so we can respond to your mentorship enquiry.' }),
  }),
  sourcePage: z.string().trim().max(120).optional().default('contact'),
  website: z.string().max(200).optional().default(''),
  formLoadedAt: z.number().optional(),
});

export type EnquiryPayload = z.infer<typeof enquirySchema>;

const DUPLICATE_WINDOW_MS = 15 * 60 * 1000;
const MIN_HUMAN_SUBMIT_MS = 800;

export const createEnquiry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const payload = req.body as EnquiryPayload;

    // 1. Honeypot spam protection
    if (payload.website && payload.website.trim().length > 0) {
      throw new AppError('Automated submission rejected.', 400, 'SPAM_DETECTED');
    }

    // 2. Minimum interaction timing protection
    if (typeof payload.formLoadedAt === 'number') {
      const elapsed = Date.now() - payload.formLoadedAt;
      if (elapsed >= 0 && elapsed < MIN_HUMAN_SUBMIT_MS) {
        throw new AppError(
          'Submission occurred too quickly. Please review your details and submit again.',
          400,
          'SUBMISSION_TOO_FAST'
        );
      }
    }

    // 3. Duplicate submission prevention (email + normalized mobile + plan within 15 minutes)
    const normalizedEmail = payload.email.toLowerCase();
    const normalizedDigits = payload.mobile.replace(/\D/g, '').slice(-10);
    const fingerprint = crypto
      .createHash('sha256')
      .update(`${normalizedEmail}|${normalizedDigits}|${payload.selectedPlan}`)
      .digest('hex');

    const cutoffDate = new Date(Date.now() - DUPLICATE_WINDOW_MS);
    const recentDuplicate = await Enquiry.findOne({
      submissionFingerprint: fingerprint,
      createdAt: { $gte: cutoffDate },
    })
      .select('_id createdAt selectedPlanName')
      .lean();

    if (recentDuplicate) {
      throw new AppError(
        `Your enquiry for ${recentDuplicate.selectedPlanName} was already received recently. To prevent duplicate entries, please allow 15 minutes before submitting the same enquiry again.`,
        409,
        'DUPLICATE_ENQUIRY'
      );
    }

    const enquiry = await Enquiry.create({
      fullName: payload.fullName,
      email: normalizedEmail,
      mobile: payload.mobile,
      targetExam: payload.targetExam,
      targetAttemptYear: payload.targetAttemptYear,
      preparationLevel: payload.preparationLevel,
      preferredLanguage: payload.preferredLanguage,
      selectedPlan: payload.selectedPlan,
      selectedPlanName: PLAN_LABELS[payload.selectedPlan],
      message: payload.message || '',
      consentAccepted: true,
      sourcePage: payload.sourcePage || 'website',
      submissionFingerprint: fingerprint,
    });

    res.status(201).json({
      success: true,
      message:
        'Thank you for your mentorship enquiry. Your details have been recorded securely and will be reviewed shortly.',
      data: {
        referenceId: enquiry._id.toString().slice(-8).toUpperCase(),
        fullName: enquiry.fullName,
        selectedPlan: enquiry.selectedPlan,
        selectedPlanName: enquiry.selectedPlanName,
        submittedAt: enquiry.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
