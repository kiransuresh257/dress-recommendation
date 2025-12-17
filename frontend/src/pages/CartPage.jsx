import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/400x600?text=No+Image';

const getProductImage = (images) => {
  if (Array.isArray(images)) {
    const valid = images.find((img) => typeof img === 'string' && img.trim().length > 0);
    if (valid) return valid;
  }
  return PLACEHOLDER_IMAGE;
};

export default function CartPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    // Wait for auth to finish loading before redirecting
    if (authLoading) return;
    
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/cart' } } });
      return;
    }
    fetchCart();
  }, [isAuthenticated, authLoading, navigate]);

  const fetchCart = async () => {
    try {
      const response = await axios.get('/api/cart');
      setCart(response.data.data.cart);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to load cart' });
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, size, newQuantity) => {
    if (newQuantity < 1) return;
    
    setUpdating(true);
    try {
      const response = await axios.put('/api/cart/item', {
        productId,
        size,
        quantity: newQuantity,
      });
      setCart(response.data.data.cart);
      setMessage({ type: 'success', text: 'Cart updated' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update quantity' });
    } finally {
      setUpdating(false);
    }
  };

  const removeItem = async (productId, size) => {
    if (!window.confirm('Remove this item from cart?')) return;
    
    setUpdating(true);
    try {
      const response = await axios.delete('/api/cart/item', {
        data: { productId, size },
      });
      setCart(response.data.data.cart);
      setMessage({ type: 'success', text: 'Item removed from cart' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to remove item' });
    } finally {
      setUpdating(false);
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Clear all items from cart?')) return;
    
    setUpdating(true);
    try {
      await axios.delete('/api/cart');
      fetchCart();
      setMessage({ type: 'success', text: 'Cart cleared' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to clear cart' });
    } finally {
      setUpdating(false);
    }
  };

  // Show loading while auth is being verified
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">{authLoading ? 'Verifying...' : 'Loading cart...'}</p>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-primary-600">
              Smart Dress
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/profile" className="text-sm text-gray-600 hover:text-primary-600">
                My Profile
              </Link>
              <Link to="/" className="text-sm text-gray-600 hover:text-primary-600">
                Home
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-600 mt-2">
            {isEmpty ? 'Your cart is empty' : `${cart.items.length} item${cart.items.length > 1 ? 's' : ''} in your cart`}
          </p>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message.text}
          </div>
        )}

        {isEmpty ? (
          /* Empty Cart */
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Start shopping to add items to your cart</p>
            <Link to="/recommend" className="btn-primary inline-block">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {/* Clear Cart Button */}
              <div className="flex justify-end">
                <button
                  onClick={clearCart}
                  disabled={updating}
                  className="text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Clear Cart
                </button>
              </div>

              {cart.items.map((item) => (
                <div key={`${item.product._id}-${item.size}`} className="bg-white rounded-lg shadow-sm p-4 flex gap-4">
                  {/* Product Image */}
                  <div className="w-24 h-24 flex-shrink-0">
                    <img
                      src={getProductImage(item.product.images)}
                      alt={item.product.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                        <p className="text-sm text-gray-600 capitalize">{item.product.category}</p>
                        {item.size && (
                          <p className="text-sm text-gray-600">Size: {item.size}</p>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(item.product._id, item.size)}
                        disabled={updating}
                        className="text-red-600 hover:text-red-700 text-sm disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex justify-between items-center">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.product._id, item.size, item.quantity - 1)}
                          disabled={updating || item.quantity <= 1}
                          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          −
                        </button>
                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product._id, item.size, item.quantity + 1)}
                          disabled={updating}
                          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <p className="text-sm text-gray-600">₹{item.price} each</p>
                        <p className="font-semibold text-gray-900">₹{(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{cart.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (18% GST)</span>
                    <span>₹{cart.tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>{cart.shippingCost === 0 ? 'FREE' : `₹${cart.shippingCost}`}</span>
                  </div>
                  {cart.shippingCost === 0 && cart.subtotal < 2000 && (
                    <p className="text-xs text-green-600">
                      🎉 Free shipping on orders above ₹2,000!
                    </p>
                  )}
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span>₹{cart.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="btn-primary w-full text-center block mb-3"
                >
                  Proceed to Checkout
                </Link>
                
                <Link
                  to="/recommend"
                  className="block text-center text-sm text-primary-600 hover:text-primary-700"
                >
                  Continue Shopping
                </Link>

                {/* Payment Methods */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-xs text-gray-600 mb-2">We accept:</p>
                  <div className="flex gap-2">
                    <div className="px-2 py-1 bg-gray-100 rounded text-xs">COD</div>
                    <div className="px-2 py-1 bg-gray-100 rounded text-xs">Card</div>
                    <div className="px-2 py-1 bg-gray-100 rounded text-xs">UPI</div>
                    <div className="px-2 py-1 bg-gray-100 rounded text-xs">Net Banking</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
