import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { IPyqSession, PyqSession } from '../models/PyqSession.js';
import { PyqRegistration } from '../models/PyqRegistration.js';

export const PYQ_SESSION_COOKIE = 'ra_pyq_session';
export const PYQ_ADMIN_COOKIE = 'ra_pyq_admin';

export const sha256Hex = (value: string): string =>
  crypto.createHash('sha256').update(value).digest('hex');

export const parseCookies = (cookieHeader: string | undefined): Record<string, string> => {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
};

export interface PyqRequest extends Request {
  pyqSession?: IPyqSession;
}

export const resolveActivePyqSession = async (req: Request): Promise<IPyqSession | null> => {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[PYQ_SESSION_COOKIE];
  if (!rawToken || rawToken.length < 24) return null;

  const tokenDigest = sha256Hex(rawToken);
  const session = await PyqSession.findOne({
    tokenDigest,
    revoked: false,
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;

  const registration = await PyqRegistration.findById(session.registrationId)
    .select('status')
    .lean();

  if (!registration || registration.status !== 'approved') {
    await PyqSession.updateOne({ _id: session._id }, { $set: { revoked: true } });
    return null;
  }

  return session;
};

export const requirePyqSession = async (
  req: PyqRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.setHeader('Cache-Control', 'private, no-store');
    const session = await resolveActivePyqSession(req);
    if (!session) {
      res.status(401).json({
        success: false,
        code: 'PYQ_AUTH_REQUIRED',
        message: 'Please enter a valid access code to access the full question bank.',
      });
      return;
    }
    req.pyqSession = session;
    next();
  } catch (error) {
    next(error);
  }
};

export const signAdminToken = (expiresAtMs: number): string => {
  const payload = String(expiresAtMs);
  const sig = crypto.createHmac('sha256', env.pyqAdminKey).update(payload).digest('hex');
  return `${payload}.${sig}`;
};

export const verifyAdminToken = (token: string | undefined): boolean => {
  if (!token || !env.pyqAdminKey) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [expStr, sig] = parts;
  const exp = Number.parseInt(expStr, 10);
  if (!Number.isFinite(exp) || exp <= Date.now()) return false;

  const expected = crypto.createHmac('sha256', env.pyqAdminKey).update(expStr).digest('hex');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
};

export const requirePyqAdmin = (req: Request, res: Response, next: NextFunction): void => {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!env.pyqAdminKey) {
    res.status(503).json({
      success: false,
      code: 'ADMIN_UNCONFIGURED',
      message: 'Admin verification key is not configured on the server.',
    });
    return;
  }

  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[PYQ_ADMIN_COOKIE];
  if (!verifyAdminToken(token)) {
    res.status(401).json({
      success: false,
      code: 'ADMIN_AUTH_REQUIRED',
      message: 'Administrator sign-in is required.',
    });
    return;
  }

  next();
};
