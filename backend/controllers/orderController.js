import orderService from '../services/orderService.js';

/**
 * Order Controllers
 * Handles HTTP requests for order operations
 */

/**
 * Create new order from cart
 * POST /api/orders
 */
export const createOrder = async (req, res, next) => {
  try {
    const { shippingAddressId, paymentMethod, discount } = req.body;

    if (!shippingAddressId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Shipping address and payment method are required',
      });
    }

    const result = await orderService.createOrder(req.user.id, {
      shippingAddressId,
      paymentMethod,
      discount,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's orders (or all orders for admin)
 * GET /api/orders
 */
export const getOrders = async (req, res, next) => {
  try {
    const { status, limit = 20, page = 1, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Check if user is admin
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super-admin';
    const userId = isAdmin ? null : req.user.id;

    const result = await orderService.getOrders(userId, {
      status,
      limit: parseInt(limit),
      skip,
      search,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get single order by ID
 * GET /api/orders/:orderId
 */
export const getOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    
    // Check if user is admin
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super-admin';
    const userId = isAdmin ? null : req.user.id;

    const result = await orderService.getOrderById(userId, orderId);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get order by order number (public tracking)
 * GET /api/orders/track/:orderNumber
 */
export const trackOrder = async (req, res, next) => {
  try {
    const { orderNumber } = req.params;

    const result = await orderService.getOrderByNumber(orderNumber);

    if (!result.success) {
      return res.status(404).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel order
 * POST /api/orders/:orderId/cancel
 */
export const cancelOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Cancellation reason is required',
      });
    }

    const result = await orderService.cancelOrder(req.user.id, orderId, reason);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Update order status (admin only)
 * PUT /api/orders/:orderId/status
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status, note } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required',
      });
    }

    const result = await orderService.updateOrderStatus(orderId, status, note);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Update payment status
 * PUT /api/orders/:orderId/payment
 */
export const updatePaymentStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status, transactionId } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Payment status is required',
      });
    }

    const result = await orderService.updatePaymentStatus(orderId, {
      status,
      transactionId,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get order statistics (user or admin)
 * GET /api/orders/stats/summary
 */
export const getOrderStats = async (req, res, next) => {
  try {
    // Check if user is admin
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super-admin';
    const userId = isAdmin ? null : req.user.id;
    
    const result = await orderService.getOrderStats(userId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};
