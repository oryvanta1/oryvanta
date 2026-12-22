import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderByOrderNumber,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/track/:orderNumber', protect, getOrderByOrderNumber);

export default router;
