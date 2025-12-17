import cartService from '../services/cartService.js';

/**
 * Cart Controllers
 * Handles HTTP requests for shopping cart operations
 */

/**
 * Get user's cart
 * GET /api/cart
 */
export const getCart = async (req, res, next) => {
  try {
    const result = await cartService.getCart(req.user.id);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Add item to cart
 * POST /api/cart/add
 */
export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity, size } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required',
      });
    }

    const result = await cartService.addToCart(req.user.id, productId, quantity, size);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Update cart item quantity
 * PUT /api/cart/item
 */
export const updateCartItem = async (req, res, next) => {
  try {
    const { productId, size, quantity } = req.body;

    if (!productId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required',
      });
    }

    const result = await cartService.updateCartItem(req.user.id, productId, size, quantity);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Remove item from cart
 * DELETE /api/cart/item
 */
export const removeFromCart = async (req, res, next) => {
  try {
    const { productId, size } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required',
      });
    }

    const result = await cartService.removeFromCart(req.user.id, productId, size);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Clear cart
 * DELETE /api/cart
 */
export const clearCart = async (req, res, next) => {
  try {
    const result = await cartService.clearCart(req.user.id);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Sync cart prices with current product prices
 * POST /api/cart/sync
 */
export const syncCartPrices = async (req, res, next) => {
  try {
    const result = await cartService.syncCartPrices(req.user.id);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};
