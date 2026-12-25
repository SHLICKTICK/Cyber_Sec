import express from 'express';
import {
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protectAdmin } from '../middleware/adminAuth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();

const orderCreateLimiter = createRateLimiter({
  name: 'order-create',
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: 'Too many orders submitted recently. Please wait a few minutes.',
});

const orderLookupLimiter = createRateLimiter({
  name: 'order-lookup',
  windowMs: 5 * 60 * 1000,
  max: 60,
  message: 'Too many order status lookups. Please wait a moment.',
});

router.get('/', protectAdmin, getAllOrders);
router.post('/', orderCreateLimiter, createOrder);
router.get('/:id', orderLookupLimiter, getOrderById);
router.put('/:id', protectAdmin, updateOrderStatus);

export default router;