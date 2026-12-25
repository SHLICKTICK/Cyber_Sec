import express from 'express';
import {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../controllers/menuController.js';
import { protectAdmin } from '../middleware/adminAuth.js';

const router = express.Router();

router.get('/', getMenuItems);
router.get('/:id', getMenuItemById);
router.post('/', protectAdmin, createMenuItem);
router.put('/:id', protectAdmin, updateMenuItem);
router.delete('/:id', protectAdmin, deleteMenuItem);

export default router;