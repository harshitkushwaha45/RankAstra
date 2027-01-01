import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { PyqRegistration } from '../models/PyqRegistration.js';
import { PyqSession } from '../models/PyqSession.js';
import {
  PYQ_ADMIN_COOKIE,
  sha256Hex,
  signAdminToken,
  verifyAdminToken,
  parseCookies,
} from '../middleware/pyqAuth.js';
import { AppError } from '../middleware/errorHandler.js';

const adminLoginSchema = z.object({
  adminKey: z.string().trim().min(1, 'Please enter the administrator verification key.'),
});

const generateAccessCode = (): string => {
  const hex = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `RA-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
};

export const adminLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    if (!env.pyqAdminKey) {
      throw new AppError('Admin key is not configured on the server.', 503, 'ADMIN_UNCONFIGURED');
    }

    const { adminKey } = adminLoginSchema.parse(req.body);
    const providedBuf = Buffer.from(sha256Hex(adminKey), 'utf8');
    const expectedBuf = Buffer.from(sha256Hex(env.pyqAdminKey), 'utf8');

    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      throw new AppError('Invalid administrator key.', 401, 'INVALID_ADMIN_KEY');
    }

    const ttlMs = 8 * 60 * 60 * 1000;
    const token = signAdminToken(Date.now() + ttlMs);

    res.cookie(PYQ_ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: env.isProduction,
      path: '/api/pyq/admin',
      maxAge: ttlMs,
    });

    res.status(200).json({ success: true, authenticated: true });
  } catch (error) {
    next(error);
  }
};

export const adminLogout = (_req: Request, res: Response): void => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.clearCookie(PYQ_ADMIN_COOKIE, { path: '/api/pyq/admin' });
  res.status(200).json({ success: true, authenticated: false });
};

export const adminStatus = (req: Request, res: Response): void => {
  res.setHeader('Cache-Control', 'private, no-store');
  const cookies = parseCookies(req.headers.cookie);
  res.status(200).json({
    success: true,
    authenticated: verifyAdminToken(cookies[PYQ_ADMIN_COOKIE]),
  });
};

export const adminGetOverview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const requestedStatus =
      typeof req.query.status === 'string' &&
      ['pending', 'approved', 'rejected', 'revoked'].includes(req.query.status.trim())
        ? req.query.status.trim()
        : 'all';

    const [allRegistrations, activeSessions] = await Promise.all([
      PyqRegistration.find({})
        .select('-accessCodeDigest')
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      PyqSession.countDocuments({
        revoked: false,
        expiresAt: { $gt: new Date() },
      }),
    ]);

    const stats = {
      pending: allRegistrations.filter((r) => r.status === 'pending').length,
      approved: allRegistrations.filter((r) => r.status === 'approved').length,
      rejected: allRegistrations.filter((r) => r.status === 'rejected').length,
      revoked: allRegistrations.filter((r) => r.status === 'revoked').length,
      activeSessions,
    };

    const filtered =
      requestedStatus === 'all'
        ? allRegistrations
        : allRegistrations.filter((r) => r.status === requestedStatus);

    const registrations = filtered.map((r) => ({
      id: String(r._id),
      registrationRef: r.registrationRef,
      fullName: r.fullName,
      mobile: r.mobile,
      email: r.email || undefined,
      preferredLanguage: r.preferredLanguage,
      transactionRef: r.transactionRef,
      amountInr: r.planPriceInr ?? 99,
      status: r.status,
      codePrefix: r.accessCodeLastFour ? `RA-****-${r.accessCodeLastFour}` : undefined,
      reviewNotes: r.reviewNote || undefined,
      reviewedAt: r.approvedAt || r.revokedAt || undefined,
      createdAt: r.createdAt,
    }));

    res.status(200).json({
      success: true,
      data: {
        stats,
        paymentsEnabled: env.pyqPaymentsEnabled,
        registrations,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const adminApproveRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const id = String(req.params.id || '').trim();
    const record = await PyqRegistration.findById(id);

    if (!record) {
      throw new AppError('Registration record not found.', 404, 'REGISTRATION_NOT_FOUND');
    }

    if (record.status !== 'pending') {
      throw new AppError(
        `Cannot approve registration with current status "${record.status}".`,
        409,
        'INVALID_STATUS_TRANSITION'
      );
    }

    const plaintextCode = generateAccessCode();
    record.status = 'approved';
    record.accessCodeDigest = sha256Hex(plaintextCode);
    record.accessCodeLastFour = plaintextCode.slice(-4);
    record.approvedAt = new Date();
    record.reviewNote = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    await record.save();

    const baseSiteUrl = (process.env.SITE_URL || env.allowedOrigins[0] || 'https://rankastra.in').replace(
      /\/+$/,
      ''
    );
    const whatsappMessage = `Hello ${record.fullName}, your RankAstra UPSC PYQ Intelligence access is approved (Ref: ${record.registrationRef}). Your personal access code is: ${plaintextCode}. Open ${baseSiteUrl}/pyq/register to enter this code and start practising all 3,657 bilingual questions.`;

    res.status(200).json({
      success: true,
      data: {
        registrationRef: record.registrationRef,
        fullName: record.fullName,
        mobile: record.mobile,
        status: record.status,
        accessCode: plaintextCode,
        whatsappUrl: `https://wa.me/91${record.mobile}?text=${encodeURIComponent(whatsappMessage)}`,
        whatsappMessage,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const adminRejectRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const id = String(req.params.id || '').trim();
    const record = await PyqRegistration.findById(id);

    if (!record) {
      throw new AppError('Registration record not found.', 404, 'REGISTRATION_NOT_FOUND');
    }

    if (record.status !== 'pending') {
      throw new AppError('Only pending registrations can be rejected.', 409, 'INVALID_STATUS_TRANSITION');
    }

    record.status = 'rejected';
    record.reviewNote = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    await record.save();

    res.status(200).json({
      success: true,
      data: { registrationRef: record.registrationRef, status: record.status },
    });
  } catch (error) {
    next(error);
  }
};

export const adminRevokeRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const id = String(req.params.id || '').trim();
    const record = await PyqRegistration.findById(id);

    if (!record) {
      throw new AppError('Registration record not found.', 404, 'REGISTRATION_NOT_FOUND');
    }

    if (record.status !== 'approved') {
      throw new AppError('Only approved registrations can be revoked.', 409, 'INVALID_STATUS_TRANSITION');
    }

    record.status = 'revoked';
    record.accessCodeDigest = null;
    record.revokedAt = new Date();
    record.reviewNote = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    await record.save();

    // Immediately terminate all active student sessions for this user
    await PyqSession.updateMany({ registrationId: record._id }, { $set: { revoked: true } });

    res.status(200).json({
      success: true,
      data: { registrationRef: record.registrationRef, status: record.status },
    });
  } catch (error) {
    next(error);
  }
};
