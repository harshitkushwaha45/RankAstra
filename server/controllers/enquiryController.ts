import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Enquiry, EnquiryStatus } from '../models/Enquiry.js';
import { AppError } from '../middleware/errorHandler.js';

const PLAN_LABELS: Record<'foundation' | 'edge' | 'pinnacle', string> = {
  foundation: 'RankAstra Foundation (₹999 / Month)',
  edge: 'RankAstra Edge (₹2,499 / Month)',
  pinnacle: 'RankAstra Pinnacle (₹14,999 / 6 Months)',
};

const PLAN_PRICES: Record<'foundation' | 'edge' | 'pinnacle', number> = {
  foundation: 999,
  edge: 2499,
  pinnacle: 14999,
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
  submissionType: z.enum(['enquiry', 'direct-enrollment']).optional().default('enquiry'),
  transactionRef: z.string().trim().max(80).optional().default(''),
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

    const isDirectEnrollment = payload.submissionType === 'direct-enrollment';
    const normalizedUtr = (payload.transactionRef || '').trim().toUpperCase();

    if (isDirectEnrollment && normalizedUtr.length < 6) {
      throw new AppError(
        'Please enter your valid UPI Transaction Reference / UTR (at least 6 characters).',
        400,
        'VALIDATION_ERROR'
      );
    }

    if (isDirectEnrollment && normalizedUtr) {
      const existingPaid = await Enquiry.findOne({
        submissionType: 'direct-enrollment',
        transactionRef: normalizedUtr,
      })
        .select('_id')
        .lean();

      if (existingPaid) {
        throw new AppError(
          'This UPI Transaction Reference / UTR has already been submitted.',
          409,
          'DUPLICATE_TRANSACTION'
        );
      }
    }

    const amountInr = isDirectEnrollment ? PLAN_PRICES[payload.selectedPlan] : 0;

    // 3. Duplicate submission prevention (email + normalized mobile + plan + type within 15 minutes)
    const normalizedEmail = payload.email.toLowerCase();
    const normalizedDigits = payload.mobile.replace(/\D/g, '').slice(-10);
    const fingerprint = crypto
      .createHash('sha256')
      .update(`${normalizedEmail}|${normalizedDigits}|${payload.selectedPlan}|${payload.submissionType}`)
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
        `Your request for ${recentDuplicate.selectedPlanName} was already received recently. To prevent duplicate entries, please allow 15 minutes before submitting the same request again.`,
        409,
        'DUPLICATE_ENQUIRY'
      );
    }

    const enquiry = await Enquiry.create({
      submissionType: payload.submissionType,
      transactionRef: normalizedUtr,
      amountInr,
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
      message: isDirectEnrollment
        ? 'Thank you for joining RankAstra Mentorship. Your enrollment and transaction reference have been recorded.'
        : 'Thank you for your mentorship enquiry. Your details have been recorded securely and will be reviewed shortly.',
      data: {
        referenceId: enquiry._id.toString().slice(-8).toUpperCase(),
        submissionType: enquiry.submissionType,
        transactionRef: enquiry.transactionRef || undefined,
        amountInr: enquiry.amountInr || undefined,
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

export const adminListEnquiries = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const typeFilter =
      req.query.type === 'direct-enrollment' || req.query.type === 'enquiry'
        ? req.query.type
        : 'all';

    const filter = typeFilter === 'all' ? {} : { submissionType: typeFilter };

    const [items, paidCount, enquiryCount] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).limit(200).lean(),
      Enquiry.countDocuments({ submissionType: 'direct-enrollment' }),
      Enquiry.countDocuments({ submissionType: 'enquiry' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          paidCount,
          enquiryCount,
          totalCount: paidCount + enquiryCount,
        },
        enquiries: items.map((doc) => ({
          id: doc._id.toString(),
          referenceId: doc._id.toString().slice(-8).toUpperCase(),
          submissionType: doc.submissionType,
          transactionRef: doc.transactionRef || '',
          amountInr: doc.amountInr || 0,
          fullName: doc.fullName,
          email: doc.email,
          mobile: doc.mobile,
          targetExam: doc.targetExam,
          targetAttemptYear: doc.targetAttemptYear,
          preparationLevel: doc.preparationLevel,
          preferredLanguage: doc.preferredLanguage,
          selectedPlan: doc.selectedPlan,
          selectedPlanName: doc.selectedPlanName,
          message: doc.message || '',
          status: doc.status,
          createdAt: doc.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateEnquiryStatusSchema = z.object({
  status: z.enum(['new', 'reviewed', 'contacted', 'archived']),
});

export const adminUpdateEnquiryStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const id = String(req.params.id || '').trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid enquiry identifier.', 400, 'INVALID_ENQUIRY_ID');
    }

    const { status } = updateEnquiryStatusSchema.parse(req.body);
    const updated = await Enquiry.findByIdAndUpdate(
      id,
      { $set: { status: status as EnquiryStatus } },
      { new: true }
    ).lean();

    if (!updated) {
      throw new AppError('Enquiry record not found.', 404, 'ENQUIRY_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: {
        id: updated._id.toString(),
        status: updated.status,
      },
    });
  } catch (error) {
    next(error);
  }
};
