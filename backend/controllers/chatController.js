import geminiService from '../services/geminiService.js';

/**
 * Chat Controllers
 * Handle chat interactions with Gemini AI
 */

/**
 * Send a chat message
 * POST /api/chat
 */
export const sendChatMessage = async (req, res, next) => {
  try {
    const { message, conversationHistory } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
      });
    }

    // Build user context if authenticated
    const userContext = {};
    if (req.user) {
      userContext.userId = req.user.id;
      if (req.user.measurements) {
        userContext.measurements = req.user.measurements;
      }
      if (req.user.preferences) {
        userContext.preferences = req.user.preferences;
      }
    }

    const result = await geminiService.chat(message, conversationHistory || [], userContext);

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get fashion advice
 * POST /api/chat/fashion-advice
 */
export const getFashionAdvice = async (req, res, next) => {
  try {
    const { query, context } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Query is required',
      });
    }

    // Add user context if authenticated
    const userContext = context || {};
    if (req.user) {
      userContext.userId = req.user.id;
    }

    const result = await geminiService.getFashionAdvice(query, userContext);

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Analyze outfit
 * POST /api/chat/analyze-outfit
 */
export const analyzeOutfit = async (req, res, next) => {
  try {
    const { description, imageUrl } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Outfit description is required',
      });
    }

    const result = await geminiService.analyzeOutfit(description, imageUrl);

    if (!result.success) {
      return res.status(500).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};
