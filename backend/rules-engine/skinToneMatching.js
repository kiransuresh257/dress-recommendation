/**
 * Skin Tone Color Matching Module
 * Recommends colors that complement different skin tones
 */

/**
 * Define color recommendations for each skin tone
 */
const skinToneColorMap = {
  fair: {
    recommended: ['pastel pink', 'lavender', 'baby blue', 'mint green', 'coral', 'champagne', 'silver', 'burgundy', 'navy'],
    neutral: ['white', 'beige', 'grey', 'black'],
    avoid: ['neon yellow', 'very bright orange']
  },
  light: {
    recommended: ['soft pink', 'peach', 'light blue', 'mint', 'coral', 'champagne', 'rose gold', 'maroon', 'teal'],
    neutral: ['white', 'cream', 'grey', 'navy'],
    avoid: []
  },
  medium: {
    recommended: ['emerald', 'teal', 'coral', 'gold', 'warm red', 'purple', 'orange', 'olive', 'brown'],
    neutral: ['white', 'black', 'beige', 'navy'],
    avoid: []
  },
  olive: {
    recommended: ['emerald green', 'gold', 'orange', 'rust', 'burgundy', 'purple', 'teal', 'brown', 'mustard'],
    neutral: ['black', 'navy', 'grey', 'white'],
    avoid: ['pale pink', 'very light pastels']
  },
  tan: {
    recommended: ['bright colors', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'gold', 'white'],
    neutral: ['black', 'brown', 'navy'],
    avoid: []
  },
  dark: {
    recommended: ['bright white', 'electric blue', 'hot pink', 'yellow', 'orange', 'emerald', 'gold', 'silver', 'red'],
    neutral: ['black', 'navy', 'brown'],
    avoid: ['very dark colors that blend']
  },
  deep: {
    recommended: ['bright colors', 'white', 'gold', 'silver', 'jewel tones', 'hot pink', 'electric blue', 'emerald'],
    neutral: ['black', 'navy'],
    avoid: []
  }
};

/**
 * Check if a color complements the user's skin tone
 * @param {String} color - Product color
 * @param {String} skinTone - User's skin tone
 * @returns {String} 'recommended' | 'neutral' | 'avoid' | 'unknown'
 */
export const getColorSuitability = (color, skinTone) => {
  if (!skinTone || !skinToneColorMap[skinTone]) {
    return 'unknown';
  }
  
  const colorLower = color.toLowerCase();
  const toneMap = skinToneColorMap[skinTone];
  
  // Check if color is in recommended list
  if (toneMap.recommended.some(rec => colorLower.includes(rec) || rec.includes(colorLower))) {
    return 'recommended';
  }
  
  // Check if color is in neutral list
  if (toneMap.neutral.some(neu => colorLower.includes(neu) || neu.includes(colorLower))) {
    return 'neutral';
  }
  
  // Check if color is in avoid list
  if (toneMap.avoid.some(av => colorLower.includes(av) || av.includes(colorLower))) {
    return 'avoid';
  }
  
  return 'unknown';
};

/**
 * Calculate skin tone compatibility score for a product
 * @param {Array} productColors - Product's available colors
 * @param {String} skinTone - User's skin tone
 * @returns {Object} { score: 0-100, suitableColors: array, explanation: string }
 */
export const calculateSkinToneMatch = (productColors, skinTone) => {
  if (!skinTone) {
    return {
      score: 50, // Neutral if no skin tone provided
      suitableColors: [],
      explanation: 'No skin tone specified',
    };
  }
  
  if (!productColors || productColors.length === 0) {
    return {
      score: 30,
      suitableColors: [],
      explanation: 'Product has no color options',
    };
  }
  
  const suitableColors = [];
  const neutralColors = [];
  const avoidColors = [];
  
  productColors.forEach((color) => {
    const suitability = getColorSuitability(color, skinTone);
    
    if (suitability === 'recommended') {
      suitableColors.push(color);
    } else if (suitability === 'neutral') {
      neutralColors.push(color);
    } else if (suitability === 'avoid') {
      avoidColors.push(color);
    }
  });
  
  // Calculate score
  let score = 40; // Base score
  
  // High score for recommended colors
  if (suitableColors.length > 0) {
    score = 85 + (suitableColors.length * 5); // Up to 100
    score = Math.min(score, 100);
    
    return {
      score,
      suitableColors,
      explanation: `Perfect for ${skinTone} skin tone (${suitableColors.join(', ')})`,
    };
  }
  
  // Medium score for neutral colors
  if (neutralColors.length > 0) {
    score = 65 + (neutralColors.length * 3);
    score = Math.min(score, 75);
    
    return {
      score,
      suitableColors: neutralColors,
      explanation: `Neutral colors work well (${neutralColors.join(', ')})`,
    };
  }
  
  // Low score if colors should be avoided
  if (avoidColors.length > 0) {
    return {
      score: 25,
      suitableColors: [],
      explanation: 'Colors may not be the most flattering for your skin tone',
    };
  }
  
  // Unknown colors get medium score
  return {
    score: 50,
    suitableColors: [],
    explanation: 'Colors have unknown compatibility with your skin tone',
  };
};

/**
 * Get list of recommended colors for a skin tone
 * @param {String} skinTone - User's skin tone
 * @returns {Array} Recommended colors
 */
export const getRecommendedColorsForSkinTone = (skinTone) => {
  if (!skinTone || !skinToneColorMap[skinTone]) {
    return [];
  }
  
  return skinToneColorMap[skinTone].recommended;
};
