/**
 * Style Matching Module
 * Calculates how well a product's style matches user preferences
 */

/**
 * Calculate style match score
 * @param {Array} productStyles - Product's style tags
 * @param {Array} userStyles - User's preferred style tags
 * @returns {Object} { score: 0-100, matchedStyles: array, explanation: string }
 */
export const calculateStyleMatch = (productStyles, userStyles) => {
  if (!userStyles || userStyles.length === 0) {
    return {
      score: 50, // Neutral score if no preference
      matchedStyles: [],
      explanation: 'No style preference specified',
    };
  }
  
  if (!productStyles || productStyles.length === 0) {
    return {
      score: 30,
      matchedStyles: [],
      explanation: 'Product has no style tags',
    };
  }
  
  // Normalize to lowercase for comparison
  const normalizedProductStyles = productStyles.map((s) => s.toLowerCase());
  const normalizedUserStyles = userStyles.map((s) => s.toLowerCase());
  
  // Find matched styles
  const matchedStyles = normalizedProductStyles.filter((style) =>
    normalizedUserStyles.includes(style)
  );
  
  // Calculate score based on match percentage
  const matchPercentage = matchedStyles.length / normalizedUserStyles.length;
  const baseScore = matchPercentage * 100;
  
  // Bonus for multiple matches
  const bonusScore = Math.min(matchedStyles.length * 5, 20);
  
  const finalScore = Math.min(baseScore + bonusScore, 100);
  
  // Generate explanation
  let explanation;
  if (matchedStyles.length === 0) {
    explanation = 'No style match';
  } else if (matchedStyles.length === normalizedUserStyles.length) {
    explanation = `Perfect style match (${matchedStyles.join(', ')})`;
  } else if (matchedStyles.length >= normalizedUserStyles.length / 2) {
    explanation = `Good style match (${matchedStyles.join(', ')})`;
  } else {
    explanation = `Partial style match (${matchedStyles.join(', ')})`;
  }
  
  return {
    score: Math.round(finalScore),
    matchedStyles,
    matchCount: matchedStyles.length,
    explanation,
  };
};

/**
 * Filter products by style tags
 * @param {Array} products - Array of products
 * @param {Array} userStyles - User's preferred style tags
 * @param {Boolean} strictMatch - If true, require at least one style match
 * @returns {Array} Filtered products
 */
export const filterByStyles = (products, userStyles, strictMatch = false) => {
  if (!userStyles || userStyles.length === 0) {
    return products; // Return all if no preference
  }
  
  const normalizedUserStyles = userStyles.map((s) => s.toLowerCase());
  
  return products.filter((product) => {
    if (!product.styleTags || product.styleTags.length === 0) {
      return !strictMatch; // Exclude if strict match required
    }
    
    const normalizedProductStyles = product.styleTags.map((s) => s.toLowerCase());
    const hasMatch = normalizedProductStyles.some((style) =>
      normalizedUserStyles.includes(style)
    );
    
    return strictMatch ? hasMatch : true;
  });
};
