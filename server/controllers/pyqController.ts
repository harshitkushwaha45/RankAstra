import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { NextFunction, Request, Response } from 'express';
import { FilterQuery } from 'mongoose';
import { z } from 'zod';
import { env } from '../config/env.js';
import { IPyqQuestion, PyqQuestion } from '../models/PyqQuestion.js';
import { PyqFigure } from '../models/PyqFigure.js';
import { PyqRegistration } from '../models/PyqRegistration.js';
import { PyqSession } from '../models/PyqSession.js';
import {
  PYQ_SESSION_COOKIE,
  PyqRequest,
  resolveActivePyqSession,
  sha256Hex,
} from '../middleware/pyqAuth.js';
import { AppError } from '../middleware/errorHandler.js';

const setPrivateNoStore = (res: Response): void => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
};

const getTierFilter = (tier: 'free' | 'full'): FilterQuery<IPyqQuestion> => {
  if (tier === 'full') {
    return { bookEdition: env.pyqBookEdition };
  }
  if (env.allowProposedFreeSample) {
    return {
      bookEdition: env.pyqBookEdition,
      $or: [{ isApprovedFree: true }, { isProposedFree: true }],
    };
  }
  return {
    bookEdition: env.pyqBookEdition,
    isApprovedFree: true,
  };
};

type PyqStemProjection = Pick<
  IPyqQuestion,
  'questionId' | 'year' | 'number' | 'scorable' | 'flags' | 'figures' | 'en' | 'hi'
>;

const projectQuestionStem = (q: PyqStemProjection) => ({
  id: q.questionId,
  year: q.year,
  number: q.number,
  scorable: q.scorable,
  flags: q.flags,
  figures: q.figures,
  en: {
    subject: q.en.subject,
    topic: q.en.topic,
    level: q.en.level,
    stem: q.en.stem,
    options: q.en.options,
    page: q.en.page,
    endPage: q.en.endPage,
  },
  hi: {
    subject: q.hi.subject,
    topic: q.hi.topic,
    level: q.hi.level,
    stem: q.hi.stem,
    options: q.hi.options,
    page: q.hi.page,
    endPage: q.hi.endPage,
  },
});

const projectLanguageReview = (lang: IPyqQuestion['en']) => ({
  source: lang.source,
  kind: lang.kind,
  why: lang.why,
  steps: lang.steps,
  revision: lang.revision,
  related: lang.related,
  traps: lang.traps,
  facts: lang.facts,
  note: lang.note,
  withdrawal: lang.withdrawal || '',
});

export const getPyqOverviewStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    setPrivateNoStore(res);
    const freeFilter = getTierFilter('free');
    const [totalCount, freeCount, scorableCount] = await Promise.all([
      PyqQuestion.countDocuments({ bookEdition: env.pyqBookEdition }),
      PyqQuestion.countDocuments(freeFilter),
      PyqQuestion.countDocuments({ bookEdition: env.pyqBookEdition, scorable: true }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalBilingual: totalCount,
        scorableCount,
        reviewOnlyCount: Math.max(0, totalCount - scorableCount),
        freeSampleCount: freeCount,
        freeSampleAvailable: freeCount > 0,
        paymentsEnabled: env.pyqPaymentsEnabled,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPyqIndex =
  (tier: 'free' | 'full') =>
  async (req: PyqRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      setPrivateNoStore(res);
      const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 140) : '';
      const baseFilter = getTierFilter(tier);

      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'i');
        baseFilter.$and = [
          {
            $or: [
              { questionId: search.toLowerCase() },
              { 'en.subject': regex },
              { 'en.topic': regex },
              { 'en.stem': regex },
              { 'en.options': regex },
              { 'hi.subject': regex },
              { 'hi.topic': regex },
              { 'hi.stem': regex },
              { 'hi.options': regex },
            ],
          },
        ];
      }

      const rows = await PyqQuestion.find(baseFilter)
        .select('questionId year number scorable figures hasTrick en.subject en.topic hi.subject hi.topic')
        .sort({ 'en.bookIndex': 1, year: -1, number: 1 })
        .lean();

      const items = rows.map((r) => ({
        id: r.questionId,
        year: r.year,
        number: r.number,
        en: { subject: r.en.subject, topic: r.en.topic },
        hi: { subject: r.hi.subject, topic: r.hi.topic },
        scorable: r.scorable,
        figure: Array.isArray(r.figures) && r.figures.length > 0,
        trick: Boolean(r.hasTrick),
      }));

      res.status(200).json({
        success: true,
        scope: tier === 'free' ? 'guest' : req.pyqSession?.registrationRef || 'member',
        items,
      });
    } catch (error) {
      next(error);
    }
  };

export const getPyqItem =
  (tier: 'free' | 'full') =>
  async (req: PyqRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      setPrivateNoStore(res);
      const id = String(req.params.id || '').trim().toLowerCase();
      if (!/^q\d{4}-\d+$/.test(id)) {
        throw new AppError('Invalid question identifier.', 400, 'INVALID_QUESTION_ID');
      }

      const filter: FilterQuery<IPyqQuestion> = {
        ...getTierFilter(tier),
        questionId: id,
      };

      const question = await PyqQuestion.findOne(filter).lean<PyqStemProjection>();
      if (!question) {
        throw new AppError('Question unavailable in this collection.', 404, 'QUESTION_NOT_FOUND');
      }

      res.status(200).json(projectQuestionStem(question));
    } catch (error) {
      next(error);
    }
  };

const answerSchema = z.object({
  choice: z.union([z.null(), z.number().int().min(0).max(3)]),
});

export const submitPyqAnswer =
  (tier: 'free' | 'full') =>
  async (req: PyqRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      setPrivateNoStore(res);
      const id = String(req.params.id || '').trim().toLowerCase();
      if (!/^q\d{4}-\d+$/.test(id)) {
        throw new AppError('Invalid question identifier.', 400, 'INVALID_QUESTION_ID');
      }

      const { choice } = answerSchema.parse(req.body);
      const filter: FilterQuery<IPyqQuestion> = {
        ...getTierFilter(tier),
        questionId: id,
      };

      const question = await PyqQuestion.findOne(filter).lean();
      if (!question) {
        throw new AppError('Question unavailable in this collection.', 404, 'QUESTION_NOT_FOUND');
      }

      const scored = Boolean(question.scorable && choice !== null);
      const right = Boolean(scored && choice === question.correct);

      res.status(200).json({
        id: question.questionId,
        year: question.year,
        number: question.number,
        correct: question.correct,
        scored,
        right,
        en: projectLanguageReview(question.en),
        hi: projectLanguageReview(question.hi),
      });
    } catch (error) {
      next(error);
    }
  };

export const getPyqFigure =
  (tier: 'free' | 'full') =>
  async (req: PyqRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      setPrivateNoStore(res);
      const filename = String(req.params.filename || '').trim();
      const match = filename.match(/^(q\d{4}-\d+)-\d+\.(jpeg|png)$/);
      if (!match) {
        throw new AppError('Invalid figure reference.', 400, 'INVALID_FIGURE');
      }

      const questionId = match[1];
      const ext = match[2];

      const question = await PyqQuestion.findOne({
        ...getTierFilter(tier),
        questionId,
      })
        .select('figures')
        .lean();

      if (!question || !question.figures.includes(filename)) {
        throw new AppError('Requested figure is unavailable.', 404, 'FIGURE_NOT_FOUND');
      }

      const figuresBase = path.resolve(env.pyqDataDir, 'figures');
      const targetPath = path.resolve(figuresBase, path.basename(filename));
      if (targetPath.startsWith(figuresBase) && fs.existsSync(targetPath)) {
        res.setHeader('Content-Type', `image/${ext}`);
        res.sendFile(targetPath);
        return;
      }

      // Fallback for cloud hosts (e.g. Render) without local figure files on disk
      const storedFigure = await PyqFigure.findOne({ filename }).lean();
      if (!storedFigure || !storedFigure.data) {
        throw new AppError('Figure file not found on server.', 404, 'FIGURE_FILE_MISSING');
      }

      const binaryData = Buffer.isBuffer(storedFigure.data)
        ? storedFigure.data
        : Buffer.from((storedFigure.data as { buffer: ArrayBuffer }).buffer);

      res.setHeader('Content-Type', storedFigure.contentType || `image/${ext}`);
      res.send(binaryData);
    } catch (error) {
      next(error);
    }
  };

export const pyqRegisterSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Full name cannot exceed 100 characters.'),
  mobile: z
    .string()
    .trim()
    .refine(
      (val) => /^([6-9]\d{9})$/.test(val.replace(/\D/g, '').slice(-10)),
      'Please enter a valid 10-digit Indian mobile number.'
    ),
  preferredLanguage: z.enum(['en', 'hi']),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .default('')
    .refine((val) => !val || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val), 'Please enter a valid email address.'),
  transactionRef: z
    .string()
    .trim()
    .min(4, 'Please enter a valid Transaction / UTR reference (min 4 characters).')
    .max(80, 'Transaction reference cannot exceed 80 characters.')
    .regex(/^[A-Za-z0-9._-]+$/, 'Transaction reference may contain only letters, numbers, dots, underscores or hyphens.'),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm your consent and accept the Terms & Conditions.' }),
  }),
});

export const registerPyqAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    setPrivateNoStore(res);
    const payload = pyqRegisterSchema.parse(req.body);
    const normalizedMobile = payload.mobile.replace(/\D/g, '').slice(-10);
    const normalizedRef = payload.transactionRef.toUpperCase();

    const duplicate = await PyqRegistration.findOne({ transactionRef: normalizedRef })
      .select('registrationRef status')
      .lean();

    if (duplicate) {
      throw new AppError(
        'This transaction / UTR reference has already been submitted. Please contact WhatsApp support if you need status assistance.',
        409,
        'DUPLICATE_TRANSACTION_REF'
      );
    }

    const registrationRef = `PYQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    const record = await PyqRegistration.create({
      registrationRef,
      fullName: payload.fullName,
      mobile: normalizedMobile,
      preferredLanguage: payload.preferredLanguage,
      email: payload.email || '',
      transactionRef: normalizedRef,
      planTitle: 'UPSC PYQ Intelligence — Lifetime Access',
      planPriceInr: 99,
      consentAccepted: true,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      data: {
        registrationRef: record.registrationRef,
        status: record.status,
        paymentsEnabled: env.pyqPaymentsEnabled,
      },
    });
  } catch (error) {
    next(error);
  }
};

const pyqLoginSchema = z.object({
  code: z.string().trim().min(4, 'Please enter your access code.').max(120),
});

export const loginPyqAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    setPrivateNoStore(res);
    const { code } = pyqLoginSchema.parse(req.body);
    const digest = sha256Hex(code.trim().toUpperCase());

    const registration = await PyqRegistration.findOne({
      accessCodeDigest: digest,
      status: 'approved',
    });

    if (!registration) {
      throw new AppError('Invalid or revoked access code.', 401, 'INVALID_ACCESS_CODE');
    }

    // Revoke any existing session cookie this browser held
    const existing = await resolveActivePyqSession(req);
    if (existing) {
      await PyqSession.updateOne({ _id: existing._id }, { $set: { revoked: true } });
    }

    const sessionToken = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + env.pyqSessionTtlMs);

    await PyqSession.create({
      tokenDigest: sha256Hex(sessionToken),
      registrationId: registration._id,
      registrationRef: registration.registrationRef,
      studentName: registration.fullName,
      preferredLanguage: registration.preferredLanguage,
      revoked: false,
      expiresAt,
    });

    res.cookie(PYQ_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProduction,
      path: '/api/pyq',
      maxAge: env.pyqSessionTtlMs,
    });

    res.status(200).json({
      success: true,
      active: true,
      scope: registration.registrationRef,
      studentName: registration.fullName,
      preferredLanguage: registration.preferredLanguage,
    });
  } catch (error) {
    next(error);
  }
};

export const logoutPyqAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    setPrivateNoStore(res);
    const existing = await resolveActivePyqSession(req);
    if (existing) {
      await PyqSession.updateOne({ _id: existing._id }, { $set: { revoked: true } });
    }
    res.clearCookie(PYQ_SESSION_COOKIE, { path: '/api/pyq' });
    res.status(200).json({ success: true, active: false });
  } catch (error) {
    next(error);
  }
};

export const getPyqSessionStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    setPrivateNoStore(res);
    const session = await resolveActivePyqSession(req);
    if (!session) {
      res.status(200).json({ success: true, active: false });
      return;
    }

    res.status(200).json({
      success: true,
      active: true,
      scope: session.registrationRef,
      studentName: session.studentName,
      preferredLanguage: session.preferredLanguage,
    });
  } catch (error) {
    next(error);
  }
};
