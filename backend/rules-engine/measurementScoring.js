/**
 * Measurement Scoring Module
 * Calculates how well a product's measurements fit the user's measurements
 */

/**
 * Calculate fit score for a single measurement dimension
 * @param {Number} userMeasurement - User's measurement (cm)
 * @param {Object} productRange - Product's measurement range {min, max}
 * @param {Number} tolerance - Tolerance in cm
 * @returns {Object} { score: 0-100, explanation: string }
 */
export const calculateDimensionFit = (userMeasurement, productRange, tolerance = 5) => {
  const { min, max } = productRange;
  const midPoint = (min + max) / 2;
  
  // Perfect fit: user measurement within product range
  if (userMeasurement >= min && userMeasurement <= max) {
    // Calculate how centered the measurement is
    const distanceFromMid = Math.abs(userMeasurement - midPoint);
    const range = max - min;
    const centeredness = 1 - (distanceFromMid / (range / 2));
    const score = 80 + (centeredness * 20); // 80-100 for within range
    
    return {
      score: Math.round(score),
      explanation: 'Perfect fit',
      status: 'perfect',
    };
  }
  
  // Check if within tolerance
  const distanceBelow = min - userMeasurement;
  const distanceAbove = userMeasurement - max;
  const distance = Math.max(distanceBelow, distanceAbove);
  
  if (distance <= tolerance) {
    // Within tolerance: score based on distance
    const score = 80 - ((distance / tolerance) * 30); // 50-80 for within tolerance
    const isSmall = distanceBelow > 0;
    
    return {
      score: Math.round(score),
      explanation: isSmall ? 'Slightly small but acceptable' : 'Slightly large but acceptable',
      status: 'acceptable',
    };
  }
  
  // Outside tolerance: low score, should be filtered out
  return {
    score: Math.max(0, 50 - distance * 2),
    explanation: distance > tolerance + 5 ? 'Poor fit' : 'Marginal fit',
    status: 'poor',
  };
};

/**
 * Calculate overall measurement fit score
 * @param {Object} userMeasurements - { bust, waist, hip }
 * @param {Object} productMeasurements - Product's measurements
 * @param {Number} tolerance - Tolerance in cm
 * @returns {Object} { score: 0-100, breakdown: object, explanation: string }
 */
export const calculateMeasurementFit = (userMeasurements, productMeasurements, tolerance = 5) => {
  const dimensions = ['bust', 'waist', 'hip'];
  const results = {};
  let totalScore = 0;
  let perfectCount = 0;
  let acceptableCount = 0;
  
  // Calculate score for each dimension
  dimensions.forEach((dimension) => {
    if (userMeasurements[dimension] && productMeasurements[dimension]) {
      results[dimension] = calculateDimensionFit(
        userMeasurements[dimension],
        productMeasurements[dimension],
        tolerance
      );
      totalScore += results[dimension].score;
      
      if (results[dimension].status === 'perfect') perfectCount++;
      if (results[dimension].status === 'acceptable') acceptableCount++;
    }
  });
  
  // Average score across all dimensions
  const avgScore = totalScore / dimensions.length;
  
  // Generate explanation
  let explanation;
  if (perfectCount === 3) {
    explanation = 'Excellent fit on all measurements';
  } else if (perfectCount >= 2) {
    explanation = 'Very good fit with minor adjustments';
  } else if (acceptableCount >= 2) {
    explanation = 'Good fit with some adjustments';
  } else if (avgScore >= 50) {
    explanation = 'Acceptable fit';
  } else {
    explanation = 'Fit may not be ideal';
  }
  
  return {
    score: Math.round(avgScore),
    breakdown: results,
    explanation,
    perfectCount,
    acceptableCount,
  };
};

/**
 * Filter products by measurements before scoring
 * @param {Array} products - Array of products
 * @param {Object} userMeasurements - User's measurements
 * @param {Number} tolerance - Tolerance in cm
 * @returns {Array} Filtered products that could fit
 */
export const filterByMeasurements = (products, userMeasurements, tolerance = 5) => {
  return products.filter((product) => {
    const dimensions = ['bust', 'waist', 'hip'];
    
    // Check if all dimensions are within acceptable range
    return dimensions.every((dimension) => {
      if (!userMeasurements[dimension] || !product.measurements[dimension]) {
        return true; // Skip if measurement not provided
      }
      
      const userMeas = userMeasurements[dimension];
      const { min, max } = product.measurements[dimension];
      
      // Allow within tolerance
      return userMeas >= (min - tolerance) && userMeas <= (max + tolerance);
    });
  });
};
