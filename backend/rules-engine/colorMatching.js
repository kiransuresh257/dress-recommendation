/**
 * Color Matching Module
 * Calculates how well a product's colors match user preferences
 */

/**
 * Calculate color match score
 * @param {Array} productColors - Product's available colors
 * @param {Array} userColors - User's preferred colors
 * @returns {Object} { score: 0-100, matchedColors: array, explanation: string }
 */
export const calculateColorMatch = (productColors, userColors) => {
  if (!userColors || userColors.length === 0) {
    return {
      score: 50, // Neutral score if no preference
      matchedColors: [],
      explanation: 'No color preference specified',
    };
  }
  
  if (!productColors || productColors.length === 0) {
    return {
      score: 30,
      matchedColors: [],
      explanation: 'Product has no color options',
    };
  }
  
  // Normalize to lowercase for comparison
  const normalizedProductColors = productColors.map((c) => c.toLowerCase());
  const normalizedUserColors = userColors.map((c) => c.toLowerCase());
  
  // Find matched colors
  const matchedColors = normalizedProductColors.filter((color) =>
    normalizedUserColors.includes(color)
  );
  
  // Calculate score based on match
  if (matchedColors.length === 0) {
    return {
      score: 20,
      matchedColors: [],
      explanation: 'Color does not match preference',
    };
  }
  
  // Base score for having at least one match
  let score = 60;
  
  // Bonus for each matched color
  score += matchedColors.length * 15;
  
  // Cap at 100
  score = Math.min(score, 100);
  
  // Generate explanation
  let explanation;
  if (matchedColors.length === normalizedUserColors.length) {
    explanation = `Perfect color match (${matchedColors.join(', ')})`;
  } else if (matchedColors.length > 1) {
    explanation = `Multiple color matches (${matchedColors.join(', ')})`;
  } else {
    explanation = `Available in preferred color (${matchedColors[0]})`;
  }
  
  return {
    score: Math.round(score),
    matchedColors,
    matchCount: matchedColors.length,
    explanation,
  };
};

/**
 * Filter products by color
 * @param {Array} products - Array of products
 * @param {Array} userColors - User's preferred colors
 * @param {Boolean} strictMatch - If true, require color match
 * @returns {Array} Filtered products
 */
export const filterByColors = (products, userColors, strictMatch = false) => {
  if (!userColors || userColors.length === 0) {
    return products; // Return all if no preference
  }
  
  const normalizedUserColors = userColors.map((c) => c.toLowerCase());
  
  return products.filter((product) => {
    if (!product.colors || product.colors.length === 0) {
      return !strictMatch; // Exclude if strict match required
    }
    
    const normalizedProductColors = product.colors.map((c) => c.toLowerCase());
    const hasMatch = normalizedProductColors.some((color) =>
      normalizedUserColors.includes(color)
    );
    
    return strictMatch ? hasMatch : true;
  });
};

/**
 * Color complementarity check (for fallback recommendations)
 * @param {String} color1 - First color
 * @param {String} color2 - Second color
 * @returns {Boolean} True if colors complement each other
 */
export const areColorsComplementary = (color1, color2) => {
  const complementaryPairs = {
    red: ['white', 'black', 'gold', 'cream'],
    blue: ['white', 'silver', 'gold', 'beige'],
    black: ['white', 'red', 'gold', 'silver'],
    white: ['black', 'blue', 'red', 'navy'],
    green: ['white', 'beige', 'brown', 'cream'],
    pink: ['white', 'grey', 'black', 'silver'],
    purple: ['white', 'gold', 'silver', 'cream'],
    yellow: ['white', 'grey', 'blue', 'black'],
    navy: ['white', 'beige', 'gold', 'cream'],
    brown: ['white', 'cream', 'beige', 'gold'],
  };
  
  const c1 = color1.toLowerCase();
  const c2 = color2.toLowerCase();
  
  return (
    complementaryPairs[c1]?.includes(c2) || complementaryPairs[c2]?.includes(c1)
  );
};
