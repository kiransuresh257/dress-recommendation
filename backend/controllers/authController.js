import authService from '../services/authService.js';

/**
 * POST /api/auth/login
 * Admin login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }
    
    const result = await authService.login(email, password);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * GET /api/auth/me
 * Get current admin user
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const admin = await authService.getAdminById(req.user.id);
    
    res.status(200).json({
      success: true,
      data: admin
    });
  } catch (error) {
    next(error);
  }
};
