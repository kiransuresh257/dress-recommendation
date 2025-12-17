import Product from '../models/Product.js';
import { generateRecommendations } from '../rules-engine/recommendationEngine.js';

/**
 * Recommendation Service Layer
 * Handles business logic for generating dress recommendations
 */
class RecommendationService {
  /**
   * Generate recommendations based on user preferences
   * @param {Object} userPreferences - User's preferences and measurements
   * @returns {Promise<Object>} Recommendations with scores and explanations
   */
  async getRecommendations(userPreferences) {
    try {
      // Validate input
      this.validateInput(userPreferences);
      
      // Normalize input
      const normalized = this.normalizeInput(userPreferences);
      
      // Get products filtered by gender (include unisex products)
      const gender = normalized.gender.toLowerCase();
      const allProducts = await Product.find({ 
        inStock: true,
        $or: [
          { gender: gender },
          { gender: 'unisex' }
        ]
      }).lean();
      
      if (allProducts.length === 0) {
        return {
          success: false,
          message: 'No products available',
          data: [],
        };
      }
      
      // Generate recommendations
      const result = await generateRecommendations(allProducts, normalized);
      
      return result;
    } catch (error) {
      throw new Error(`Failed to generate recommendations: ${error.message}`);
    }
  }
  
  /**
   * Validate user input
   * @param {Object} userPreferences - User preferences
   */
  validateInput(userPreferences) {
    // Check if gender is provided
    if (!userPreferences.gender) {
      throw new Error('Gender is required');
    }

    // Validate gender value
    const validGenders = ['male', 'female', 'unisex'];
    if (!validGenders.includes(userPreferences.gender.toLowerCase())) {
      throw new Error('Gender must be male, female, or unisex');
    }
    
    // Check if at least occasion is provided
    if (!userPreferences.occasion) {
      throw new Error('Occasion is required');
    }
    
    // Validate measurements if provided
    if (userPreferences.measurements) {
      const { bust, waist, hip } = userPreferences.measurements;
      
      if (bust && (bust < 60 || bust > 150)) {
        throw new Error('Bust measurement must be between 60-150 cm');
      }
      if (waist && (waist < 50 || waist > 130)) {
        throw new Error('Waist measurement must be between 50-130 cm');
      }
      if (hip && (hip < 70 || hip > 160)) {
        throw new Error('Hip measurement must be between 70-160 cm');
      }
    }
    
    // Validate budget if provided
    if (userPreferences.budget) {
      if (userPreferences.budget < 0) {
        throw new Error('Budget must be a positive number');
      }
    }
    
    // Validate occasion
    const validOccasions = [
      'casual',
      'party',
      'formal',
      'festive',
      'wedding',
      'cocktail',
      'office',
      'date-night',
    ];
    
    if (!validOccasions.includes(userPreferences.occasion.toLowerCase())) {
      throw new Error(
        `Invalid occasion. Must be one of: ${validOccasions.join(', ')}`
      );
    }
    
    // Validate skin tone if provided
    if (userPreferences.skinTone) {
      const validSkinTones = ['fair', 'light', 'medium', 'olive', 'tan', 'dark', 'deep'];
      if (!validSkinTones.includes(userPreferences.skinTone.toLowerCase())) {
        throw new Error(
          `Invalid skin tone. Must be one of: ${validSkinTones.join(', ')}`
        );
      }
    }
  }
  
  /**
   * Normalize user input
   * @param {Object} userPreferences - Raw user preferences
   * @returns {Object} Normalized preferences
   */
  normalizeInput(userPreferences) {
    const normalized = {
      gender: userPreferences.gender?.toLowerCase() || 'female',
      occasion: userPreferences.occasion?.toLowerCase(),
      budget: userPreferences.budget ? parseFloat(userPreferences.budget) : null,
      measurements: {},
      styles: [],
      colors: [],
    };
    
    // Normalize measurements
    if (userPreferences.measurements) {
      if (userPreferences.measurements.bust) {
        normalized.measurements.bust = parseFloat(userPreferences.measurements.bust);
      }
      if (userPreferences.measurements.waist) {
        normalized.measurements.waist = parseFloat(userPreferences.measurements.waist);
      }
      if (userPreferences.measurements.hip) {
        normalized.measurements.hip = parseFloat(userPreferences.measurements.hip);
      }
      if (userPreferences.measurements.height) {
        normalized.measurements.height = parseFloat(userPreferences.measurements.height);
      }
    }
    
    // Normalize styles
    if (userPreferences.styles) {
      normalized.styles = Array.isArray(userPreferences.styles)
        ? userPreferences.styles.map((s) => s.toLowerCase())
        : [userPreferences.styles.toLowerCase()];
    }
    
    // Normalize colors
    if (userPreferences.colors) {
      normalized.colors = Array.isArray(userPreferences.colors)
        ? userPreferences.colors.map((c) => c.toLowerCase())
        : [userPreferences.colors.toLowerCase()];
    }
    
    // Normalize skin tone
    if (userPreferences.skinTone) {
      normalized.skinTone = userPreferences.skinTone.toLowerCase();
    }
    
    return normalized;
  }
  
  /**
   * Get recommendation with detailed explanation for a specific product
   * @param {String} productId - Product ID
   * @param {Object} userPreferences - User preferences
   * @returns {Promise<Object>} Detailed recommendation
   */
  async getSingleRecommendation(productId, userPreferences) {
    try {
      // Get product
      const product = await Product.findById(productId).lean();
      
      if (!product) {
        throw new Error('Product not found');
      }
      
      // Validate and normalize input
      this.validateInput(userPreferences);
      const normalized = this.normalizeInput(userPreferences);
      
      // Get all products to generate recommendations
      const allProducts = [product];
      
      // Generate recommendation
      const result = await generateRecommendations(allProducts, normalized);
      
      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Product does not match your preferences',
          data: null,
        };
      }
      
      return {
        success: true,
        data: result.data[0],
      };
    } catch (error) {
      throw new Error(`Failed to generate recommendation: ${error.message}`);
    }
  }
}

export default new RecommendationService();
