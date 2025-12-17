import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

/**
 * Cart Service
 * Handles business logic for shopping cart operations
 */
class CartService {
  /**
   * Get user's cart
   */
  async getCart(userId) {
    try {
      let cart = await Cart.findOne({ user: userId }).populate(
        'items.product',
        'name price images category inStock'
      );

      // Create cart if it doesn't exist
      if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
      }

      return {
        success: true,
        data: { cart },
        message: 'Cart retrieved successfully',
      };
    } catch (error) {
      throw new Error(`Failed to get cart: ${error.message}`);
    }
  }

  /**
   * Add item to cart
   */
  async addToCart(userId, productId, quantity, size) {
    try {
      // Verify product exists and is in stock
      const product = await Product.findById(productId);

      if (!product) {
        return {
          success: false,
          message: 'Product not found',
        };
      }

      if (!product.inStock) {
        return {
          success: false,
          message: 'Product is out of stock',
        };
      }

      // Validate size if product has sizes
      if (product.sizes && product.sizes.length > 0 && !product.sizes.includes(size)) {
        return {
          success: false,
          message: 'Invalid size selected',
        };
      }

      // Get or create cart
      let cart = await Cart.findOne({ user: userId });

      if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
      }

      // Use Cart model's addItem method
      await cart.addItem(product, quantity, size);

      // Populate and return cart
      cart = await Cart.findOne({ user: userId }).populate(
        'items.product',
        'name price images category inStock'
      );

      return {
        success: true,
        data: { cart },
        message: 'Item added to cart',
      };
    } catch (error) {
      throw new Error(`Failed to add to cart: ${error.message}`);
    }
  }

  /**
   * Update cart item quantity
   */
  async updateCartItem(userId, productId, size, quantity) {
    try {
      const cart = await Cart.findOne({ user: userId });

      if (!cart) {
        return {
          success: false,
          message: 'Cart not found',
        };
      }

      // Use Cart model's updateQuantity method
      await cart.updateQuantity(productId, size, quantity);

      // Populate and return cart
      const updatedCart = await Cart.findOne({ user: userId }).populate(
        'items.product',
        'name price images category inStock'
      );

      return {
        success: true,
        data: { cart: updatedCart },
        message: 'Cart updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update cart: ${error.message}`);
    }
  }

  /**
   * Remove item from cart
   */
  async removeFromCart(userId, productId, size) {
    try {
      const cart = await Cart.findOne({ user: userId });

      if (!cart) {
        return {
          success: false,
          message: 'Cart not found',
        };
      }

      // Use Cart model's removeItem method
      await cart.removeItem(productId, size);

      // Populate and return cart
      const updatedCart = await Cart.findOne({ user: userId }).populate(
        'items.product',
        'name price images category inStock'
      );

      return {
        success: true,
        data: { cart: updatedCart },
        message: 'Item removed from cart',
      };
    } catch (error) {
      throw new Error(`Failed to remove from cart: ${error.message}`);
    }
  }

  /**
   * Clear cart
   */
  async clearCart(userId) {
    try {
      const cart = await Cart.findOne({ user: userId });

      if (!cart) {
        return {
          success: false,
          message: 'Cart not found',
        };
      }

      // Use Cart model's clearCart method
      await cart.clearCart();

      return {
        success: true,
        data: { cart },
        message: 'Cart cleared successfully',
      };
    } catch (error) {
      throw new Error(`Failed to clear cart: ${error.message}`);
    }
  }

  /**
   * Sync cart with product prices
   * Call this to update cart item prices if product prices change
   */
  async syncCartPrices(userId) {
    try {
      const cart = await Cart.findOne({ user: userId }).populate('items.product');

      if (!cart) {
        return {
          success: false,
          message: 'Cart not found',
        };
      }

      let updated = false;

      // Update prices from products
      for (const item of cart.items) {
        if (item.product && item.price !== item.product.price) {
          item.price = item.product.price;
          updated = true;
        }
      }

      if (updated) {
        await cart.save();
      }

      return {
        success: true,
        data: { cart, updated },
        message: updated ? 'Cart prices updated' : 'Cart prices are up to date',
      };
    } catch (error) {
      throw new Error(`Failed to sync cart prices: ${error.message}`);
    }
  }
}

export default new CartService();
