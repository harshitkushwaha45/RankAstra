import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env when running via tsx (server/config) or compiled JS (server/dist/config)
const envPathCandidates = [
  path.resolve(__dirname, '../../../.env'),
  path.resolve(__dirname, '../../.env'),
];
const matchedEnvPath = envPathCandidates.find((p) => existsSync(p));
if (matchedEnvPath) {
  dotenv.config({ path: matchedEnvPath });
}
dotenv.config();

const resolvePyqDataDir = (): string => {
  if (process.env.PYQ_DATA_DIR) {
    return path.resolve(process.env.PYQ_DATA_DIR);
  }
  const candidates = [
    path.resolve(__dirname, '../data/pyq'),
    path.resolve(__dirname, '../../data/pyq'),
  ];
  return candidates.find((p) => existsSync(p)) || candidates[1];
};

const parsePositiveInt = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseAllowedOrigins = (value: string | undefined): string[] => {
  const raw = value || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

export const env = {
  nodeEnv,
  isProduction,
  port: parsePositiveInt(process.env.PORT, 5000),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rankastra',
  autoSeedDb: (process.env.AUTO_SEED_DB || 'true').toLowerCase() === 'true',
  allowedOrigins: parseAllowedOrigins(process.env.CLIENT_ORIGIN),
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMaxRequests: parsePositiveInt(process.env.RATE_LIMIT_MAX_REQUESTS, 600),
  enquiryRateLimitMax: parsePositiveInt(process.env.ENQUIRY_RATE_LIMIT_MAX, 15),

  // PYQ Data & Access Control
  pyqDataDir: resolvePyqDataDir(),
  pyqBookEdition: process.env.PYQ_BOOK_EDITION || '1995-2026-bilingual-v1',
  pyqArchiveEdition: process.env.PYQ_ARCHIVE_EDITION || '1995-2026-english-archive-v1',
  allowProposedFreeSample:
    process.env.ALLOW_PROPOSED_FREE_SAMPLE !== undefined
      ? process.env.ALLOW_PROPOSED_FREE_SAMPLE.toLowerCase() === 'true'
      : !isProduction,
  pyqSessionTtlMs: parsePositiveInt(process.env.PYQ_SESSION_TTL_MS, 24 * 60 * 60 * 1000),
  pyqAdminKey: (process.env.PYQ_ADMIN_KEY || '').trim(),
  pyqPaymentsEnabled: (process.env.PYQ_PAYMENTS_ENABLED || 'false').toLowerCase() === 'true',
};
