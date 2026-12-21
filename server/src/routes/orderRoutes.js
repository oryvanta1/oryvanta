import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderByOrderNumber,
} from '../controllers/orderController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', optionalAuth, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/track/:orderNumber', getOrderByOrderNumber);

export default router;
