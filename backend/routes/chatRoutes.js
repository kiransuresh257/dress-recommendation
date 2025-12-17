import express from 'express';
import {
  sendChatMessage,
  getFashionAdvice,
  analyzeOutfit,
} from '../controllers/chatController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Public chat endpoint
router.post('/', sendChatMessage);

// Fashion advice endpoint (can use auth context if available)
router.post('/fashion-advice', (req, res, next) => {
  // Try to authenticate, but don't require it
  const authHeader = req.headers.authorization;
  if (authHeader) {
    authenticate(req, res, (err) => {
      if (err) {
        // Continue without auth
        next();
      } else {
        next();
      }
    });
  } else {
    next();
  }
}, getFashionAdvice);

// Outfit analysis endpoint
router.post('/analyze-outfit', analyzeOutfit);

export default router;
