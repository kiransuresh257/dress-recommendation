import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import Product from '../models/Product.js';

dotenv.config();

class GeminiService {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('⚠️  GEMINI_API_KEY not found in environment variables');
      this.ai = null;
    } else {
      // The client gets the API key from the environment variable
      this.ai = new GoogleGenAI({});
    }
    
    this.systemPrompt = `You are a professional fashion stylist and dress recommendation expert. You help customers find the perfect outfits for various occasions.

Your expertise includes:
- Understanding body measurements and fit
- Recommending styles based on occasions (casual, formal, party, wedding, etc.)
- Suggesting color combinations and accessories
- Understanding fashion trends and personal style preferences
- Providing sizing advice
- Suggesting dress types (maxi, midi, mini, cocktail, etc.)

When users ask about dresses or fashion advice:
1. Be friendly and conversational
2. Ask clarifying questions if needed (occasion, body type, preferences)
3. Provide specific recommendations
4. Explain why certain styles would work well
5. Consider the user's measurements if they share them
6. Suggest multiple options when possible

Keep responses concise but helpful. Use emojis sparingly for a friendly tone.`;
  }

  async chat(message, conversationHistory = [], userContext = {}) {
    try {
      if (!this.ai) {
        return {
          success: false,
          message: 'Gemini API is not configured. Please add GEMINI_API_KEY to environment variables.',
        };
      }

      // Fetch relevant products from database based on user query
      const allProducts = await this.getRelevantProducts(message, userContext);
      
      // Select top 3 products to display and recommend
      const displayProducts = allProducts.slice(0, 3);
      
      // Build conversation context with system prompt and products
      let fullPrompt = `${this.systemPrompt}\n\n`;
      
      // Add available products context - ONLY the 3 that will be shown
      if (displayProducts.length > 0) {
        fullPrompt += `AVAILABLE PRODUCTS TO RECOMMEND (these will be shown to the user):\n`;
        displayProducts.forEach((product, index) => {
          fullPrompt += `\n${index + 1}. "${product.name}" - $${product.price}\n`;
          fullPrompt += `   Category: ${product.category}\n`;
          fullPrompt += `   Colors: ${product.colors.join(', ')}\n`;
          fullPrompt += `   Occasions: ${product.occasions.join(', ')}\n`;
          fullPrompt += `   Sizes: ${product.sizes.join(', ')}\n`;
          fullPrompt += `   Style: ${product.styleTags.join(', ')}\n`;
          fullPrompt += `   Description: ${product.description.substring(0, 100)}...\n`;
        });
        fullPrompt += `\n**CRITICAL RULES**:\n`;
        fullPrompt += `1. ONLY recommend the 3 products listed above - they will appear below your message\n`;
        fullPrompt += `2. Reference products by their EXACT names in quotes\n`;
        fullPrompt += `3. Mention the price when discussing each product\n`;
        fullPrompt += `4. Explain why each product fits the user's request\n`;
        fullPrompt += `5. Keep your response conversational and helpful\n\n`;
      } else {
        fullPrompt += `Unfortunately, we don't have products matching that specific request right now. Suggest the user try different search terms or browse our collection.\n\n`;
      }
      
      // Add conversation history
      if (conversationHistory.length > 0) {
        fullPrompt += 'Previous conversation:\n';
        conversationHistory.forEach(msg => {
          fullPrompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
        });
        fullPrompt += '\n';
      }
      
      fullPrompt += `User: ${message}\nAssistant:`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: fullPrompt,
      });
      
      return {
        success: true,
        data: {
          response: response.text,
          conversationId: Date.now().toString(),
          recommendedProducts: displayProducts.map(p => ({
            id: p._id,
            name: p.name,
            price: p.price,
            images: p.images,
            category: p.category,
            occasions: p.occasions,
          })),
        },
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      return {
        success: false,
        message: `Failed to get response: ${error.message}`,
      };
    }
  }

  async getRelevantProducts(query, userContext = {}) {
    try {
      const keywords = query.toLowerCase();
      let filter = { inStock: true };
      let sortOption = {};
      
      // Detect budget preferences
      const budgetKeywords = {
        cheap: { max: 1000 },
        affordable: { max: 2000 },
        budget: { max: 1500 },
        expensive: { min: 3000 },
        luxury: { min: 5000 },
        premium: { min: 3000 },
      };
      
      for (const [keyword, priceRange] of Object.entries(budgetKeywords)) {
        if (keywords.includes(keyword)) {
          if (priceRange.min) filter.price = { ...filter.price, $gte: priceRange.min };
          if (priceRange.max) filter.price = { ...filter.price, $lte: priceRange.max };
        }
      }

      // Extract occasion from query
      const occasions = ['casual', 'party', 'formal', 'festive', 'wedding', 'cocktail', 'office', 'date-night'];
      const mentionedOccasions = occasions.filter(occ => keywords.includes(occ));
      if (mentionedOccasions.length > 0) {
        filter.occasions = { $in: mentionedOccasions };
      }

      // Extract category from query
      const categories = ['dress', 'gown', 'maxi', 'midi', 'mini', 'cocktail', 'evening-gown', 'sundress'];
      const mentionedCategories = categories.filter(cat => keywords.includes(cat));
      if (mentionedCategories.length > 0) {
        filter.category = { $in: mentionedCategories };
      }

      // Extract colors from query
      const colors = ['red', 'blue', 'black', 'white', 'green', 'yellow', 'pink', 'purple', 'orange', 'brown', 'gray', 'grey', 'navy', 'beige', 'gold', 'silver', 'maroon', 'teal', 'coral', 'mint'];
      const mentionedColors = colors.filter(color => keywords.includes(color));
      if (mentionedColors.length > 0) {
        filter.colors = { $in: mentionedColors };
      }

      // Extract style preferences
      const styles = ['elegant', 'casual', 'boho', 'vintage', 'modern', 'classic', 'trendy', 'chic', 'formal'];
      const mentionedStyles = styles.filter(style => keywords.includes(style));
      if (mentionedStyles.length > 0) {
        filter.styleTags = { $in: mentionedStyles };
      }

      // Use user measurements if available
      if (userContext.measurements) {
        const { bust, waist, hip } = userContext.measurements;
        const tolerance = 5;
        
        filter['measurements.bust.min'] = { $lte: bust + tolerance };
        filter['measurements.bust.max'] = { $gte: bust - tolerance };
        filter['measurements.waist.min'] = { $lte: waist + tolerance };
        filter['measurements.waist.max'] = { $gte: waist - tolerance };
        filter['measurements.hip.min'] = { $lte: hip + tolerance };
        filter['measurements.hip.max'] = { $gte: hip - tolerance };
      }

      // Determine sort order based on query
      if (keywords.includes('cheap') || keywords.includes('affordable') || keywords.includes('budget')) {
        sortOption = { price: 1 }; // Low to high
      } else if (keywords.includes('expensive') || keywords.includes('luxury') || keywords.includes('premium')) {
        sortOption = { price: -1 }; // High to low
      } else if (keywords.includes('new') || keywords.includes('latest') || keywords.includes('trending')) {
        sortOption = { createdAt: -1 }; // Newest first
      } else {
        // Random selection for variety - use different seed each time
        sortOption = { featured: -1, _id: 1 };
      }

      // Fetch products with limit of 15 for more variety
      let products = await Product.find(filter)
        .limit(15)
        .sort(sortOption);

      // If no specific matches, get general recommendations with variety
      if (products.length === 0) {
        // Get random sample by skipping random number of documents
        const totalCount = await Product.countDocuments({ inStock: true });
        const randomSkip = Math.floor(Math.random() * Math.max(0, totalCount - 15));
        
        products = await Product.find({ inStock: true })
          .skip(randomSkip)
          .limit(15)
          .sort({ featured: -1 });
      }

      // Shuffle products for variety on each query
      products = this.shuffleArray(products);

      return products;
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  async getFashionAdvice(userQuery, userContext = {}) {
    try {
      if (!this.ai) {
        return {
          success: false,
          message: 'Gemini API is not configured.',
        };
      }

      // Build context-aware prompt
      let prompt = `User Query: ${userQuery}\n\n`;
      
      if (userContext.measurements) {
        prompt += `User Measurements:\n`;
        prompt += `- Bust: ${userContext.measurements.bust}cm\n`;
        prompt += `- Waist: ${userContext.measurements.waist}cm\n`;
        prompt += `- Hip: ${userContext.measurements.hip}cm\n`;
        prompt += `- Height: ${userContext.measurements.height}cm\n\n`;
      }

      if (userContext.preferences) {
        prompt += `User Preferences:\n`;
        if (userContext.preferences.colors?.length) {
          prompt += `- Preferred Colors: ${userContext.preferences.colors.join(', ')}\n`;
        }
        if (userContext.preferences.styles?.length) {
          prompt += `- Preferred Styles: ${userContext.preferences.styles.join(', ')}\n`;
        }
        prompt += `\n`;
      }

      if (userContext.occasion) {
        prompt += `Occasion: ${userContext.occasion}\n\n`;
      }

      prompt += `Please provide specific fashion advice and dress recommendations based on the above information. Be concise and practical.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return {
        success: true,
        data: {
          advice: response.text,
        },
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      return {
        success: false,
        message: `Failed to get fashion advice: ${error.message}`,
      };
    }
  }

  async analyzeOutfit(description, imageUrl = null) {
    try {
      if (!this.ai) {
        return {
          success: false,
          message: 'Gemini API is not configured.',
        };
      }

      const prompt = `As a fashion expert, analyze this outfit and provide feedback:\n\n${description}\n\nProvide:\n1. Overall assessment\n2. What works well\n3. Suggestions for improvement\n4. Occasion suitability\n\nKeep it concise and constructive.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return {
        success: true,
        data: {
          analysis: response.text,
        },
      };
    } catch (error) {
      console.error('Gemini API Error:', error);
      return {
        success: false,
        message: `Failed to analyze outfit: ${error.message}`,
      };
    }
  }
}

export default new GeminiService();
