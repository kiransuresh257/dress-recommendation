import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  trackOrder,
  cancelOrder,
  updateOrderStatus,
  updatePaymentStatus,
  getOrderStats,
} from '../controllers/orderController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public order tracking
router.get('/track/:orderNumber', trackOrder);

// Protected routes (require authentication)
router.use(authenticate);

// User order routes
router.post('/', createOrder);
router.get('/stats/summary', getOrderStats);
router.get('/', getOrders);
router.get('/:orderId', getOrderById);
router.post('/:orderId/cancel', cancelOrder);

// Admin routes (require admin or super-admin role)
router.put('/:orderId/status', authorize('admin', 'super-admin'), updateOrderStatus);
router.put('/:orderId/payment', authorize('admin', 'super-admin'), updatePaymentStatus);
router.put('/:orderId', authorize('admin', 'super-admin'), updateOrderStatus);

export default router;
