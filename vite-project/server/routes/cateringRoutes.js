import express from 'express';
import {
  submitCateringInquiry,
  getCateringInquiries,
  updateCateringInquiry,
  deleteCateringInquiry,
} from '../controllers/cateringController.js';
import { protectAdmin } from '../middleware/adminAuth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const cateringLimiter = createRateLimiter({
  name: 'catering-submit',
  windowMs: 10 * 60 * 1000,
  max: 10,
  message: 'Too many catering inquiries submitted recently. Please wait a few minutes.',
});

router.post('/', cateringLimiter, submitCateringInquiry);
router.get('/', protectAdmin, getCateringInquiries);
router.put('/:id', protectAdmin, updateCateringInquiry);
router.delete('/:id', protectAdmin, deleteCateringInquiry);

export default router;
