import express from 'express';
import {
  subscribeEmail,
  getSubscribers,
  deleteSubscriber,
} from '../controllers/subscriberController.js';
import { protectAdmin } from '../middleware/adminAuth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const subscriberLimiter = createRateLimiter({
  name: 'subscriber-submit',
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: 'Too many signup attempts. Please wait a few minutes.',
});

router.post('/', subscriberLimiter, subscribeEmail);
router.get('/', protectAdmin, getSubscribers);
router.delete('/:id', protectAdmin, deleteSubscriber);

export default router;
