import recommendationService from '../services/recommendationService.js';

/**
 * Recommendation Controller
 * Handles HTTP requests for recommendations
 */

/**
 * POST /api/recommend
 * Generate recommendations based on user preferences
 */
export const getRecommendations = async (req, res, next) => {
  try {
    const userPreferences = req.body;
    
    const result = await recommendationService.getRecommendations(userPreferences);
    
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/recommend/:productId
 * Get recommendation for a specific product
 */
export const getSingleRecommendation = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const userPreferences = req.body;
    
    const result = await recommendationService.getSingleRecommendation(
      productId,
      userPreferences
    );
    
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};
