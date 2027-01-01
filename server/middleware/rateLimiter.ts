import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const apiRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.isProduction ? env.rateLimitMaxRequests : Math.max(env.rateLimitMaxRequests, 1000),
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
  message: {
    success: false,
    code: 'RATE_LIMITED',
    message: 'Too many requests from this IP. Please wait a few minutes before trying again.',
  },
});

export const enquiryRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.enquiryRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: 'ENQUIRY_RATE_LIMITED',
    message:
      'You have submitted several mentorship enquiries recently. Please wait 15 minutes before submitting another enquiry.',
  },
});

export const pyqAuthRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: 'PYQ_AUTH_RATE_LIMITED',
    message: 'Too many verification attempts. Please wait a minute and try again.',
  },
});
