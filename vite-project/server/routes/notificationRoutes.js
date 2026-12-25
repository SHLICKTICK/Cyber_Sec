import express from 'express';
import {
  clearAdminNotifications,
  getAdminNotifications,
  readAllAdminNotifications,
  readSingleAdminNotification,
  streamAdminNotifications,
  streamOrderUpdates,
} from '../controllers/notificationController.js';
import { protectAdmin } from '../middleware/adminAuth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const orderStreamLimiter = createRateLimiter({
  name: 'order-stream',
  windowMs: 5 * 60 * 1000,
  max: 40,
  message: 'Too many live order stream connections. Please wait a moment.',
});

// Admin real-time & notification management endpoints
router.get('/admin/stream', protectAdmin, streamAdminNotifications);
router.get('/admin', protectAdmin, getAdminNotifications);
router.put('/admin/read-all', protectAdmin, readAllAdminNotifications);
router.put('/admin/:id/read', protectAdmin, readSingleAdminNotification);
router.delete('/admin/clear', protectAdmin, clearAdminNotifications);

// Customer order live status stream
router.get('/orders/:id/stream', orderStreamLimiter, streamOrderUpdates);

export default router;
