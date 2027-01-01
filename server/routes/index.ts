import { Router } from 'express';
import mongoose from 'mongoose';
import enquiryRoutes from './enquiryRoutes.js';
import planRoutes from './planRoutes.js';
import articleRoutes from './articleRoutes.js';
import resourceRoutes from './resourceRoutes.js';
import testimonialRoutes from './testimonialRoutes.js';
import pyqRoutes from './pyqRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    service: 'RankAstra API',
    database: dbReady ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.use('/enquiries', enquiryRoutes);
router.use('/plans', planRoutes);
router.use('/articles', articleRoutes);
router.use('/resources', resourceRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/pyq', pyqRoutes);

export default router;
