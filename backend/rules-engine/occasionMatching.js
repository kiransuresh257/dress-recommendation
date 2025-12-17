/**
 * Occasion Matching Module
 * Calculates how well a product matches the user's occasion
 */

/**
 * Calculate occasion match score
 * @param {Array} productOccasions - Product's suitable occasions
 * @param {String} userOccasion - User's target occasion
 * @returns {Object} { score: 0-100, isMatch: boolean, explanation: string }
 */
export const calculateOccasionMatch = (productOccasions, userOccasion) => {
  if (!userOccasion) {
    return {
      score: 50, // Neutral score if no occasion specified
      isMatch: false,
      explanation: 'No occasion specified',
    };
  }
  
  if (!productOccasions || productOccasions.length === 0) {
    return {
      score: 30,
      isMatch: false,
      explanation: 'Product has no occasion tags',
    };
  }
  
  // Normalize to lowercase
  const normalizedProductOccasions = productOccasions.map((o) => o.toLowerCase());
  const normalizedUserOccasion = userOccasion.toLowerCase();
  
  // Check for exact match
  const exactMatch = normalizedProductOccasions.includes(normalizedUserOccasion);
  
  if (exactMatch) {
    return {
      score: 100,
      isMatch: true,
      isExactMatch: true,
      explanation: `Perfect for ${userOccasion}`,
    };
  }
  
  // Check for related occasions
  const relatedOccasions = getRelatedOccasions(normalizedUserOccasion);
  const hasRelatedMatch = normalizedProductOccasions.some((occasion) =>
    relatedOccasions.includes(occasion)
  );
  
  if (hasRelatedMatch) {
    const matchedOccasion = normalizedProductOccasions.find((occasion) =>
      relatedOccasions.includes(occasion)
    );
    
    return {
      score: 70,
      isMatch: true,
      isRelatedMatch: true,
      explanation: `Also suitable for ${matchedOccasion}`,
    };
  }
  
  // No match
  return {
    score: 20,
    isMatch: false,
    explanation: 'Not ideal for this occasion',
  };
};

/**
 * Get related occasions that might work as substitutes
 * @param {String} occasion - Target occasion
 * @returns {Array} Related occasions
 */
export const getRelatedOccasions = (occasion) => {
  const occasionGroups = {
    party: ['cocktail', 'festive', 'date-night'],
    cocktail: ['party', 'formal', 'date-night'],
    formal: ['wedding', 'cocktail', 'office'],
    wedding: ['formal', 'festive', 'cocktail'],
    festive: ['party', 'wedding', 'cocktail'],
    casual: ['office', 'date-night'],
    office: ['casual', 'formal'],
    'date-night': ['cocktail', 'party', 'casual'],
  };
  
  return occasionGroups[occasion.toLowerCase()] || [];
};

/**
 * Filter products by occasion
 * @param {Array} products - Array of products
 * @param {String} userOccasion - User's target occasion
 * @param {Boolean} includeRelated - Include related occasions
 * @returns {Array} Filtered products
 */
export const filterByOccasion = (products, userOccasion, includeRelated = true) => {
  if (!userOccasion) {
    return products; // Return all if no occasion specified
  }
  
  const normalizedUserOccasion = userOccasion.toLowerCase();
  const relatedOccasions = includeRelated ? getRelatedOccasions(normalizedUserOccasion) : [];
  const allAcceptableOccasions = [normalizedUserOccasion, ...relatedOccasions];
  
  return products.filter((product) => {
    if (!product.occasions || product.occasions.length === 0) {
      return false;
    }
    
    const normalizedProductOccasions = product.occasions.map((o) => o.toLowerCase());
    
    return normalizedProductOccasions.some((occasion) =>
      allAcceptableOccasions.includes(occasion)
    );
  });
};

/**
 * Check if occasion is formal/dressy
 * @param {String} occasion - Occasion name
 * @returns {Boolean} True if formal occasion
 */
export const isFormalOccasion = (occasion) => {
  const formalOccasions = ['formal', 'wedding', 'cocktail', 'office'];
  return formalOccasions.includes(occasion.toLowerCase());
};

/**
 * Check if occasion is casual
 * @param {String} occasion - Occasion name
 * @returns {Boolean} True if casual occasion
 */
export const isCasualOccasion = (occasion) => {
  const casualOccasions = ['casual', 'date-night'];
  return casualOccasions.includes(occasion.toLowerCase());
};
