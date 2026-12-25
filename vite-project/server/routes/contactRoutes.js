import express from 'express';
import {
  submitContact,
  getContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
  getContactStats,
} from '../controllers/contactController.js';
import { protectAdmin } from '../middleware/adminAuth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const contactLimiter = createRateLimiter({
  name: 'contact-submit',
  windowMs: 10 * 60 * 1000,
  max: 10,
  message: 'Too many messages sent recently. Please wait a few minutes.',
});

// Public route - Submit contact form
router.post('/', contactLimiter, submitContact);

// Admin routes
router.get('/', protectAdmin, getContacts);
router.get('/stats', protectAdmin, getContactStats);
router.get('/:id', protectAdmin, getContactById);
router.put('/:id', protectAdmin, updateContactStatus);
router.delete('/:id', protectAdmin, deleteContact);

export default router;