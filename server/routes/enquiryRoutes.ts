import { Router } from 'express';
import { createEnquiry, enquirySchema } from '../controllers/enquiryController.js';
import { enquiryRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.post('/', enquiryRateLimiter, validateBody(enquirySchema), createEnquiry);

export default router;
