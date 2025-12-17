import userAuthService from '../services/userAuthService.js';

/**
 * User Authentication Controllers
 * Handles HTTP requests for user authentication and profile management
 */

/**
 * Register a new user
 * POST /api/users/register
 */
export const register = async (req, res, next) => {
  try {
    const result = await userAuthService.register(req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/users/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }
    
    const result = await userAuthService.login(email, password);
    
    if (!result.success) {
      return res.status(401).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/users/me
 */
export const getProfile = async (req, res, next) => {
  try {
    const result = await userAuthService.getUserById(req.user.id);
    
    if (!result.success) {
      return res.status(404).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * PUT /api/users/profile
 */
export const updateProfile = async (req, res, next) => {
  try {
    const result = await userAuthService.updateProfile(req.user.id, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Update user measurements
 * PUT /api/users/measurements
 */
export const updateMeasurements = async (req, res, next) => {
  try {
    const result = await userAuthService.updateMeasurements(req.user.id, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Update user preferences
 * PUT /api/users/preferences
 */
export const updatePreferences = async (req, res, next) => {
  try {
    const result = await userAuthService.updatePreferences(req.user.id, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Add shipping address
 * POST /api/users/addresses
 */
export const addAddress = async (req, res, next) => {
  try {
    const result = await userAuthService.addAddress(req.user.id, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Update shipping address
 * PUT /api/users/addresses/:addressId
 */
export const updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const result = await userAuthService.updateAddress(req.user.id, addressId, req.body);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete shipping address
 * DELETE /api/users/addresses/:addressId
 */
export const deleteAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const result = await userAuthService.deleteAddress(req.user.id, addressId);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 * PUT /api/users/change-password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current password and new password'
      });
    }
    
    const result = await userAuthService.changePassword(
      req.user.id,
      currentPassword,
      newPassword
    );
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Forgot password - request reset token
 * POST /api/users/forgot-password
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email address'
      });
    }
    
    const result = await userAuthService.forgotPassword(email);
    
    if (!result.success) {
      return res.status(404).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Reset password with token
 * POST /api/users/reset-password/:token
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;
    
    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide new password'
      });
    }
    
    const result = await userAuthService.resetPassword(token, newPassword);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's wishlist
 * GET /api/users/wishlist
 */
export const getWishlist = async (req, res, next) => {
  try {
    const result = await userAuthService.getUserById(req.user.id);
    
    if (!result.success) {
      return res.status(404).json(result);
    }
    
    // Populate wishlist products
    const user = await userAuthService.getUserWithWishlist(req.user.id);
    
    res.json({
      success: true,
      data: user.wishlist,
      message: 'Wishlist retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add product to wishlist
 * POST /api/users/wishlist/:productId
 */
export const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const result = await userAuthService.addToWishlist(req.user.id, productId);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Remove product from wishlist
 * DELETE /api/users/wishlist/:productId
 */
export const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const result = await userAuthService.removeFromWishlist(req.user.id, productId);
    
    if (!result.success) {
      return res.status(400).json(result);
    }
    
    res.json(result);
  } catch (error) {
    next(error);
  }
};
