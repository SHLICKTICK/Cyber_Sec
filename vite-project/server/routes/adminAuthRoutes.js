import express from 'express';
import {
  getAdminStatus,
  setupAdmin,
  loginAdmin,
  logoutAdmin,
  getAdminSession,
} from '../controllers/adminAuthController.js';
import { protectAdmin } from '../middleware/adminAuth.js';
import { getAdminOverview } from '../controllers/adminOverviewController.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const authRateLimiter = createRateLimiter({
  name: 'admin-auth',
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
});

router.get('/status', getAdminStatus);
router.post('/setup', authRateLimiter, setupAdmin);
router.post('/login', authRateLimiter, loginAdmin);
router.post('/logout', logoutAdmin);
router.get('/session', protectAdmin, getAdminSession);
router.get('/overview', protectAdmin, getAdminOverview);

export default router;
