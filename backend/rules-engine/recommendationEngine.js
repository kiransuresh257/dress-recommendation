/**
 * Recommendation Engine
 * Orchestrates all scoring modules and generates final recommendations
 */

import RuleConfig from '../models/RuleConfig.js';
import {
  calculateMeasurementFit,
  filterByMeasurements,
} from './measurementScoring.js';
import { calculateStyleMatch, filterByStyles } from './styleMatching.js';
import { calculateColorMatch, filterByColors } from './colorMatching.js';
import { calculateOccasionMatch, filterByOccasion } from './occasionMatching.js';
import { calculateSkinToneMatch } from './skinToneMatching.js';

/**
 * Score a single product against user preferences
 * @param {Object} product - Product to score
 * @param {Object} userPreferences - User's preferences
 * @param {Object} config - Rule configuration
 * @returns {Object} Scored product with explanation
 */
export const scoreProduct = (product, userPreferences, config) => {
  const { measurements, styles, colors, occasion, skinTone } = userPreferences;
  const { weights, tolerances, scoring } = config;
  
  // Calculate individual scores
  const measurementResult = calculateMeasurementFit(
    measurements,
    product.measurements,
    tolerances.measurement
  );
  
  const styleResult = calculateStyleMatch(product.styleTags, styles);
  
  const colorResult = calculateColorMatch(product.colors, colors);
  
  const occasionResult = calculateOccasionMatch(product.occasions, occasion);
  
  const skinToneResult = calculateSkinToneMatch(product.colors, skinTone);
  
  // Calculate weighted score
  let totalScore = 0;
  totalScore += (measurementResult.score * weights.measurementFit) / 100;
  totalScore += (styleResult.score * weights.styleMatch) / 100;
  totalScore += (colorResult.score * weights.colorMatch) / 100;
  totalScore += (occasionResult.score * weights.occasionMatch) / 100;
  
  // Add skin tone scoring (10% weight if provided)
  if (skinTone) {
    totalScore = totalScore * 0.9; // Adjust other weights to 90%
    totalScore += (skinToneResult.score * 10) / 100; // Skin tone gets 10%
  }
  
  // Apply bonuses
  let bonusScore = 0;
  
  // Perfect fit bonus
  if (measurementResult.perfectCount === 3) {
    bonusScore += scoring.perfectFitBonus;
  }
  
  // Multiple style match bonus
  if (styleResult.matchCount > 1) {
    bonusScore += scoring.multipleStyleBonus;
  }
  
  // Multiple color match bonus
  if (colorResult.matchCount > 1) {
    bonusScore += scoring.multipleColorBonus;
  }
  
  // Exact occasion match bonus
  if (occasionResult.isExactMatch) {
    bonusScore += scoring.exactOccasionBonus;
  }
  
  // Skin tone perfect match bonus
  if (skinTone && skinToneResult.score >= 85) {
    bonusScore += 5;
  }
  
  // Final score (cap at 100)
  const finalScore = Math.min(totalScore + bonusScore, 100);
  
  // Generate explanation
  const explanation = generateExplanation({
    measurementResult,
    styleResult,
    colorResult,
    occasionResult,
    skinToneResult,
    finalScore,
    bonusScore,
    hasSkinTone: !!skinTone,
  });
  
  return {
    product,
    score: Math.round(finalScore),
    breakdown: {
      measurement: {
        score: measurementResult.score,
        weight: weights.measurementFit,
        contribution: (measurementResult.score * weights.measurementFit) / 100,
        explanation: measurementResult.explanation,
        details: measurementResult.breakdown,
      },
      style: {
        score: styleResult.score,
        weight: weights.styleMatch,
        contribution: (styleResult.score * weights.styleMatch) / 100,
        explanation: styleResult.explanation,
        matchedStyles: styleResult.matchedStyles,
      },
      color: {
        score: colorResult.score,
        weight: weights.colorMatch,
        contribution: (colorResult.score * weights.colorMatch) / 100,
        explanation: colorResult.explanation,
        matchedColors: colorResult.matchedColors,
      },
      occasion: {
        score: occasionResult.score,
        weight: weights.occasionMatch,
        contribution: (occasionResult.score * weights.occasionMatch) / 100,
        explanation: occasionResult.explanation,
        isExactMatch: occasionResult.isExactMatch,
      },
      skinTone: skinTone ? {
        score: skinToneResult.score,
        weight: 10,
        contribution: (skinToneResult.score * 10) / 100,
        explanation: skinToneResult.explanation,
        suitableColors: skinToneResult.suitableColors,
      } : null,
    },
    bonusScore,
    explanation,
  };
};

/**
 * Generate human-readable explanation for the recommendation
 * @param {Object} results - Scoring results
 * @returns {String} Explanation text
 */
const generateExplanation = (results) => {
  const { measurementResult, styleResult, colorResult, occasionResult, skinToneResult, finalScore, bonusScore, hasSkinTone } =
    results;
  
  const reasons = [];
  
  // Measurement fit
  if (measurementResult.perfectCount === 3) {
    reasons.push('Excellent fit on all measurements');
  } else if (measurementResult.perfectCount >= 2) {
    reasons.push('Very good fit');
  } else if (measurementResult.score >= 60) {
    reasons.push('Good fit with some adjustments');
  }
  
  // Occasion match
  if (occasionResult.isExactMatch) {
    reasons.push(occasionResult.explanation);
  } else if (occasionResult.score >= 70) {
    reasons.push(occasionResult.explanation);
  }
  
  // Style match
  if (styleResult.matchCount > 0) {
    reasons.push(styleResult.explanation);
  }
  
  // Color match
  if (colorResult.matchCount > 0) {
    reasons.push(colorResult.explanation);
  }
  
  // Skin tone match
  if (hasSkinTone && skinToneResult.score >= 70) {
    reasons.push(skinToneResult.explanation);
  }
  
  // Add bonus information
  if (bonusScore > 0) {
    reasons.push(`Bonus points for excellent matches (+${bonusScore})`);
  }
  
  return reasons.join('. ') + '.';
};

/**
 * Filter products based on must-have criteria
 * @param {Array} products - All products
 * @param {Object} userPreferences - User preferences
 * @param {Object} config - Rule configuration
 * @returns {Array} Filtered products
 */
const applyFilters = (products, userPreferences, config) => {
  let filtered = [...products];
  
  const { occasion, measurements, budget, styles, colors } = userPreferences;
  
  // Filter by occasion (must match)
  if (occasion) {
    filtered = filterByOccasion(filtered, occasion, true);
  }
  
  // Filter by budget (with buffer)
  if (budget) {
    const budgetWithBuffer = budget * (1 + config.tolerances.priceBuffer / 100);
    filtered = filtered.filter((p) => p.price <= budgetWithBuffer);
  }
  
  // Filter by measurements (with tolerance)
  if (measurements && (measurements.bust || measurements.waist || measurements.hip)) {
    filtered = filterByMeasurements(filtered, measurements, config.tolerances.measurement);
  }
  
  // Soft filter by colors (prefer matches but don't exclude)
  if (colors && colors.length > 0) {
    const colorMatched = filterByColors(filtered, colors, false);
    if (colorMatched.length >= config.filters.minResults) {
      filtered = colorMatched;
    }
  }
  
  // Soft filter by styles (prefer matches but don't exclude)
  if (styles && styles.length > 0) {
    const styleMatched = filterByStyles(filtered, styles, false);
    if (styleMatched.length >= config.filters.minResults) {
      filtered = styleMatched;
    }
  }
  
  return filtered;
};

/**
 * Main recommendation function
 * @param {Array} allProducts - All available products
 * @param {Object} userPreferences - User preferences
 * @returns {Promise<Array>} Ranked recommendations with scores and explanations
 */
export const generateRecommendations = async (allProducts, userPreferences) => {
  try {
    // Get active rule configuration
    const config = await RuleConfig.getActiveConfig();
    
    // Apply filters first
    let candidates = applyFilters(allProducts, userPreferences, config);
    
    // If too few results, relax filters
    if (candidates.length < config.filters.minResults) {
      console.log('Too few candidates, relaxing filters...');
      // Try with just occasion and budget
      candidates = allProducts.filter((p) => {
        if (userPreferences.occasion) {
          const occasionMatch = filterByOccasion([p], userPreferences.occasion, true);
          if (occasionMatch.length === 0) return false;
        }
        if (userPreferences.budget) {
          if (p.price > userPreferences.budget * 1.2) return false;
        }
        return true;
      });
    }
    
    // Score all candidates
    const scored = candidates.map((product) => scoreProduct(product, userPreferences, config));
    
    // Filter by minimum score
    const qualified = scored.filter((item) => item.score >= config.filters.minMatchScore);
    
    // Sort by score (highest first)
    qualified.sort((a, b) => b.score - a.score);
    
    // Limit results
    const limited = qualified.slice(0, config.filters.maxResults);
    
    return {
      success: true,
      data: limited,
      metadata: {
        totalProducts: allProducts.length,
        candidatesAfterFiltering: candidates.length,
        qualifiedProducts: qualified.length,
        returnedProducts: limited.length,
        config: {
          weights: config.weights,
          minScore: config.filters.minMatchScore,
          maxResults: config.filters.maxResults,
        },
      },
    };
  } catch (error) {
    throw new Error(`Recommendation generation failed: ${error.message}`);
  }
};
