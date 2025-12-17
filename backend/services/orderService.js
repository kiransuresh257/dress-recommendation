import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

/**
 * Order Service
 * Handles business logic for order operations
 */
class OrderService {
  /**
   * Create order from cart
   */
  async createOrder(userId, orderData) {
    try {
      const { shippingAddressId, paymentMethod, discount = 0 } = orderData;

      // Get user and cart
      const user = await User.findById(userId);
      const cart = await Cart.findOne({ user: userId }).populate('items.product');

      if (!user) {
        return {
          success: false,
          message: 'User not found',
        };
      }

      if (!cart || cart.items.length === 0) {
        return {
          success: false,
          message: 'Cart is empty',
        };
      }

      // Get shipping address
      const shippingAddress = user.addresses.id(shippingAddressId);

      if (!shippingAddress) {
        return {
          success: false,
          message: 'Shipping address not found',
        };
      }

      // Verify all products are in stock
      for (const item of cart.items) {
        const product = await Product.findById(item.product._id);

        if (!product || !product.inStock) {
          return {
            success: false,
            message: `Product ${item.product.name} is out of stock`,
          };
        }
      }

      // Prepare order items with product snapshots
      const orderItems = cart.items.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.images[0] || '',
        quantity: item.quantity,
        size: item.size,
        price: item.price,
        subtotal: item.price * item.quantity,
      }));

      // Prepare shipping address object
      const shippingAddressObj = {
        addressLine1: shippingAddress.addressLine1,
        addressLine2: shippingAddress.addressLine2,
        city: shippingAddress.city,
        state: shippingAddress.state,
        pincode: shippingAddress.pincode,
        country: shippingAddress.country,
        phone: user.phone || shippingAddress.phone,
      };

      // Calculate pricing
      const subtotal = cart.subtotal;
      const tax = cart.tax;
      const shippingCost = cart.shippingCost;
      const total = subtotal + tax + shippingCost - discount;

      // Create order
      const order = await Order.create({
        user: userId,
        items: orderItems,
        shippingAddress: shippingAddressObj,
        pricing: {
          subtotal,
          tax,
          shippingCost,
          discount,
          total,
        },
        payment: {
          method: paymentMethod,
          status: paymentMethod === 'cod' ? 'pending' : 'pending',
        },
        status: 'pending',
      });

      // Clear cart after order creation
      await cart.clearCart();

      return {
        success: true,
        data: { order },
        message: 'Order created successfully',
      };
    } catch (error) {
      throw new Error(`Failed to create order: ${error.message}`);
    }
  }

  /**
   * Get user's orders (or all orders for admin)
   */
  async getOrders(userId, filters = {}) {
    try {
      const { status, limit = 20, skip = 0, search } = filters;

      const query = userId ? { user: userId } : {};

      if (status) {
        query.status = status;
      }

      // Add search functionality
      if (search) {
        query.$or = [
          { orderNumber: { $regex: search, $options: 'i' } },
          { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
        ];
      }

      const orders = await Order.find(query)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(parseInt(skip))
        .populate('items.product', 'name images category')
        .populate('user', 'email firstName lastName');

      const total = await Order.countDocuments(query);

      return {
        success: true,
        data: orders,
        pagination: {
          total,
          limit: parseInt(limit),
          skip: parseInt(skip),
          page: Math.floor(skip / limit) + 1,
          pages: Math.ceil(total / limit),
          hasMore: skip + orders.length < total,
        },
        message: 'Orders retrieved successfully',
      };
    } catch (error) {
      throw new Error(`Failed to get orders: ${error.message}`);
    }
  }

  /**
   * Get single order by ID (with optional userId for user-specific queries)
   */
  async getOrderById(userId, orderId) {
    try {
      const query = userId ? { _id: orderId, user: userId } : { _id: orderId };
      
      const order = await Order.findOne(query)
        .populate('items.product', 'name images category')
        .populate('user', 'email firstName lastName');

      if (!order) {
        return {
          success: false,
          message: 'Order not found',
        };
      }

      return {
        success: true,
        data: { order },
        message: 'Order retrieved successfully',
      };
    } catch (error) {
      throw new Error(`Failed to get order: ${error.message}`);
    }
  }

  /**
   * Get order by order number
   */
  async getOrderByNumber(orderNumber) {
    try {
      const order = await Order.findOne({ orderNumber }).populate(
        'items.product',
        'name images category'
      );

      if (!order) {
        return {
          success: false,
          message: 'Order not found',
        };
      }

      return {
        success: true,
        data: { order },
        message: 'Order retrieved successfully',
      };
    } catch (error) {
      throw new Error(`Failed to get order: ${error.message}`);
    }
  }

  /**
   * Update order status (admin only)
   */
  async updateOrderStatus(orderId, status, note = '') {
    try {
      const order = await Order.findById(orderId);

      if (!order) {
        return {
          success: false,
          message: 'Order not found',
        };
      }

      // Update status using Order model's method
      await order.updateStatus(status, note);

      return {
        success: true,
        data: { order },
        message: 'Order status updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update order status: ${error.message}`);
    }
  }

  /**
   * Cancel order
   */
  async cancelOrder(userId, orderId, reason) {
    try {
      const order = await Order.findOne({
        _id: orderId,
        user: userId,
      });

      if (!order) {
        return {
          success: false,
          message: 'Order not found',
        };
      }

      // Only allow cancellation if order is not shipped
      if (['shipped', 'delivered'].includes(order.status)) {
        return {
          success: false,
          message: 'Cannot cancel order that has been shipped',
        };
      }

      // Update order status
      await order.updateStatus('cancelled', reason);
      order.cancellationReason = reason;
      await order.save();

      return {
        success: true,
        data: { order },
        message: 'Order cancelled successfully',
      };
    } catch (error) {
      throw new Error(`Failed to cancel order: ${error.message}`);
    }
  }

  /**
   * Update payment status
   */
  async updatePaymentStatus(orderId, paymentData) {
    try {
      const { status, transactionId } = paymentData;

      const order = await Order.findById(orderId);

      if (!order) {
        return {
          success: false,
          message: 'Order not found',
        };
      }

      order.payment.status = status;

      if (transactionId) {
        order.payment.transactionId = transactionId;
      }

      if (status === 'paid') {
        order.payment.paidAt = Date.now();

        // Update order status to confirmed if it was pending
        if (order.status === 'pending') {
          await order.updateStatus('confirmed', 'Payment received');
        }
      }

      await order.save();

      return {
        success: true,
        data: { order },
        message: 'Payment status updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update payment status: ${error.message}`);
    }
  }

  /**
   * Get order statistics (for user or all orders for admin)
   */
  async getOrderStats(userId) {
    try {
      const matchQuery = userId ? { user: userId } : {};
      
      const stats = await Order.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$totalAmount' },
          },
        },
      ]);

      const totalOrders = await Order.countDocuments(matchQuery);
      const totalRevenue = await Order.aggregate([
        { $match: { ...matchQuery, paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]);

      // Convert stats array to object for easier access
      const byStatus = {};
      stats.forEach(stat => {
        byStatus[stat._id] = stat.count;
      });

      return {
        success: true,
        data: {
          total: totalOrders,
          totalRevenue: totalRevenue[0]?.total || 0,
          byStatus,
          statusBreakdown: stats,
        },
        message: 'Order statistics retrieved successfully',
      };
    } catch (error) {
      throw new Error(`Failed to get order statistics: ${error.message}`);
    }
  }
}

export default new OrderService();
