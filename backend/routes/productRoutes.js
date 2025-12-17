import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getStatistics,
  getPriceRange,
} from '../controllers/productController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);

// Special routes (must be before /:id route)
router.get('/stats/summary', getStatistics);
router.get('/price-range', getPriceRange);

// Dynamic ID route (must be last)
router.get('/:id', getProductById);

// Admin routes (protected)
router.post('/', authenticate, authorize('admin', 'super-admin'), createProduct);
router.put('/:id', authenticate, authorize('admin', 'super-admin'), updateProduct);
router.delete('/:id', authenticate, authorize('admin', 'super-admin'), deleteProduct);

export default router;
