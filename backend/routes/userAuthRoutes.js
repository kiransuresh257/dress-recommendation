import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  updateMeasurements,
  updatePreferences,
  addAddress,
  updateAddress,
  deleteAddress,
  changePassword,
  forgotPassword,
  resetPassword,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/userAuthController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Protected routes (require authentication)
router.use(authenticate); // Apply authentication middleware to all routes below

// Profile routes
router.get('/me', getProfile);
router.put('/profile', updateProfile);
router.put('/measurements', updateMeasurements);
router.put('/preferences', updatePreferences);
router.put('/change-password', changePassword);

// Address routes
router.post('/addresses', addAddress);
router.put('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', deleteAddress);

// Wishlist routes
router.get('/wishlist', getWishlist);
router.post('/wishlist/:productId', addToWishlist);
router.delete('/wishlist/:productId', removeFromWishlist);

export default router;
