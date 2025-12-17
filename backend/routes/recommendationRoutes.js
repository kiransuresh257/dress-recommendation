import express from 'express';
import {
  getRecommendations,
  getSingleRecommendation,
} from '../controllers/recommendationController.js';

const router = express.Router();

/**
 * @route   POST /api/recommend
 * @desc    Get dress recommendations based on user preferences
 * @access  Public
 * @body    {
 *            occasion: String (required),
 *            budget: Number (optional),
 *            measurements: { bust, waist, hip, height } (optional),
 *            styles: [String] (optional),
 *            colors: [String] (optional)
 *          }
 */
router.post('/', getRecommendations);

/**
 * @route   POST /api/recommend/:productId
 * @desc    Get recommendation score for a specific product
 * @access  Public
 * @body    Same as above
 */
router.post('/:productId', getSingleRecommendation);

export default router;
