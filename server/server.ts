import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import apiRoutes from './routes/index.js';
import { seedDatabase } from './utils/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createApp = (): express.Express => {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        const normalized = origin.replace(/\/+$/, '');
        if (env.allowedOrigins.includes(normalized) || !env.isProduction) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
      },
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
      credentials: true,
      maxAge: 86400,
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '24kb' }));
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));

  app.use('/api', apiRateLimiter, apiRoutes);

  // Optional combined static hosting when client/dist exists and SERVE_CLIENT=true
  const clientDistPath =
    [
      path.resolve(__dirname, '../../client/dist'),
      path.resolve(__dirname, '../client/dist'),
    ].find((p) => existsSync(p)) || '';
  if (process.env.SERVE_CLIENT === 'true' && clientDistPath) {
    app.use(express.static(clientDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.status(200).json({
        success: true,
        name: 'RankAstra API',
        tagline: "The Aspirant's Edge",
        healthEndpoint: '/api/health',
      });
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();
    if (env.autoSeedDb) {
      await seedDatabase();
    }

    const app = createApp();
    app.listen(env.port, () => {
      console.info(`[Server] RankAstra API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('[Server] Startup failed:', error);
    process.exit(1);
  }
};

startServer();
