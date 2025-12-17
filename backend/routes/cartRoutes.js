import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  syncCartPrices,
} from '../controllers/cartController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All cart routes require authentication
router.use(authenticate);

// Cart routes
router.get('/', getCart);
router.post('/add', addToCart);
router.put('/item', updateCartItem);
router.delete('/item', removeFromCart);
router.delete('/', clearCart);
router.post('/sync', syncCartPrices);

export default router;
