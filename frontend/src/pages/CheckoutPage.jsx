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

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [step, setStep] = useState(1);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [orderCreated, setOrderCreated] = useState(null);

  useEffect(() => {
    // Wait for auth to finish loading before redirecting
    if (authLoading) return;
    
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    fetchCart();
  }, [isAuthenticated, authLoading, navigate]);

  const fetchCart = async () => {
    try {
      const response = await axios.get('/api/cart');
      const cartData = response.data.data.cart;
      
      if (!cartData || cartData.items.length === 0) {
        navigate('/cart');
        return;
      }
      
      setCart(cartData);
      
      // Auto-select default address
      if (user?.addresses) {
        const defaultAddr = user.addresses.find(addr => addr.isDefault);
        if (defaultAddr) {
          setSelectedAddress(defaultAddr._id);
        } else if (user.addresses.length > 0) {
          setSelectedAddress(user.addresses[0]._id);
        }
      }
    } catch (error) {
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      setError('Please select a shipping address');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const response = await axios.post('/api/orders', {
        shippingAddressId: selectedAddress,
        paymentMethod,
      });
      
      setOrderCreated(response.data.data.order);
      setStep(4); // Move to confirmation step
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to place order');
    } finally {
      setProcessing(false);
    }
  };

  // Show loading while auth is being verified
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">{authLoading ? 'Verifying...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  const selectedAddressData = user?.addresses?.find(addr => addr._id === selectedAddress);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/" className="text-2xl font-bold text-primary-600">
            Smart Dress
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {step !== 4 ? (
          <>
            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex items-center justify-center">
                {[
                  { num: 1, label: 'Address' },
                  { num: 2, label: 'Payment' },
                  { num: 3, label: 'Review' },
                ].map((s, idx) => (
                  <div key={s.num} className="flex items-center">
                    <div className={`flex flex-col items-center ${idx > 0 ? 'ml-8' : ''}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                        step >= s.num ? 'bg-pink-500 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {s.num}
                      </div>
                      <span className={`text-sm mt-2 ${step >= s.num ? 'text-pink-600 font-medium' : 'text-gray-600'}`}>
                        {s.label}
                      </span>
                    </div>
                    {idx < 2 && (
                      <div className={`w-24 h-1 mx-4 mt-[-20px] ${step > s.num ? 'bg-pink-500' : 'bg-gray-200'}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  {/* Step 1: Shipping Address */}
                  {step === 1 && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">Select Shipping Address</h2>
                      
                      {!user?.addresses || user.addresses.length === 0 ? (
                        <div className="text-center py-8">
                          <p className="text-gray-600 mb-4">No addresses found. Please add a shipping address.</p>
                          <Link to="/profile" className="btn-primary inline-block">
                            Add Address
                          </Link>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {user.addresses.map((address) => (
                            <div
                              key={address._id}
                              onClick={() => setSelectedAddress(address._id)}
                              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                                selectedAddress === address._id
                                  ? 'border-pink-500 bg-pink-50'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                  <input
                                    type="radio"
                                    checked={selectedAddress === address._id}
                                    onChange={() => setSelectedAddress(address._id)}
                                    className="mt-1"
                                  />
                                  <div>
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="text-sm font-medium text-gray-900 uppercase">{address.label}</span>
                                      {address.isDefault && (
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Default</span>
                                      )}
                                    </div>
                                    <p className="text-sm text-gray-700">{address.addressLine1}</p>
                                    {address.addressLine2 && <p className="text-sm text-gray-700">{address.addressLine2}</p>}
                                    <p className="text-sm text-gray-700">
                                      {address.city}, {address.state} {address.pincode}
                                    </p>
                                    <p className="text-sm text-gray-700">{address.country}</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-4 mt-6">
                        <Link to="/cart" className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                          Back to Cart
                        </Link>
                        <button
                          onClick={() => setStep(2)}
                          disabled={!selectedAddress}
                          className="btn-primary disabled:opacity-50"
                        >
                          Continue to Payment
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Payment Method */}
                  {step === 2 && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">Select Payment Method</h2>
                      
                      <div className="space-y-3">
                        {[
                          { value: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
                          { value: 'card', label: 'Credit/Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
                          { value: 'upi', label: 'UPI', icon: '📱', desc: 'Google Pay, PhonePe, Paytm' },
                          { value: 'netbanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
                          { value: 'wallet', label: 'Wallet', icon: '👛', desc: 'Paytm, Amazon Pay' },
                        ].map((method) => (
                          <div
                            key={method.value}
                            onClick={() => setPaymentMethod(method.value)}
                            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                              paymentMethod === method.value
                                ? 'border-pink-500 bg-pink-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                checked={paymentMethod === method.value}
                                onChange={() => setPaymentMethod(method.value)}
                              />
                              <span className="text-2xl">{method.icon}</span>
                              <div>
                                <p className="font-medium text-gray-900">{method.label}</p>
                                <p className="text-sm text-gray-600">{method.desc}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-4 mt-6">
                        <button
                          onClick={() => setStep(1)}
                          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Back
                        </button>
                        <button
                          onClick={() => setStep(3)}
                          className="btn-primary"
                        >
                          Review Order
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Review Order */}
                  {step === 3 && (
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-6">Review Your Order</h2>
                      
                      {/* Shipping Address */}
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-2">Shipping Address</h3>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-sm font-medium text-gray-900 uppercase">{selectedAddressData?.label}</p>
                          <p className="text-sm text-gray-700">{selectedAddressData?.addressLine1}</p>
                          {selectedAddressData?.addressLine2 && <p className="text-sm text-gray-700">{selectedAddressData?.addressLine2}</p>}
                          <p className="text-sm text-gray-700">
                            {selectedAddressData?.city}, {selectedAddressData?.state} {selectedAddressData?.pincode}
                          </p>
                        </div>
                      </div>

                      {/* Payment Method */}
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-2">Payment Method</h3>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-sm text-gray-700 capitalize">{paymentMethod.replace(/([A-Z])/g, ' $1')}</p>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-2">Order Items</h3>
                        <div className="space-y-3">
                          {cart?.items.map((item) => (
                            <div key={`${item.product._id}-${item.size}`} className="flex gap-3 bg-gray-50 p-3 rounded-lg">
                              <img
                                src={getProductImage(item.product.images)}
                                alt={item.product.name}
                                className="w-16 h-16 object-cover rounded"
                                onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                              />
                              <div className="flex-grow">
                                <p className="font-medium text-gray-900">{item.product.name}</p>
                                <p className="text-sm text-gray-600">
                                  Size: {item.size} | Qty: {item.quantity}
                                </p>
                              </div>
                              <p className="font-semibold text-gray-900">₹{(item.price * item.quantity).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <button
                          onClick={() => setStep(2)}
                          disabled={processing}
                          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Back
                        </button>
                        <button
                          onClick={handlePlaceOrder}
                          disabled={processing}
                          className="btn-primary flex-grow disabled:opacity-50"
                        >
                          {processing ? (
                            <span className="flex items-center justify-center">
                              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Placing Order...
                            </span>
                          ) : (
                            'Place Order'
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Summary Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-gray-600">
                      <span>Items ({cart?.items.length})</span>
                      <span>₹{cart?.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Tax (18%)</span>
                      <span>₹{cart?.tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>{cart?.shippingCost === 0 ? 'FREE' : `₹${cart?.shippingCost}`}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex justify-between text-lg font-bold text-gray-900">
                        <span>Total</span>
                        <span>₹{cart?.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Step 4: Order Confirmation */
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
              <p className="text-gray-600 mb-6">Thank you for your order. We'll send you a confirmation email shortly.</p>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                <p className="text-sm text-gray-600 mb-2">Order Number</p>
                <p className="text-2xl font-bold text-green-700">{orderCreated?.orderNumber}</p>
              </div>

              <div className="text-left bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-4">Order Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Amount</span>
                    <span className="font-semibold">₹{orderCreated?.pricing.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method</span>
                    <span className="capitalize">{orderCreated?.payment.method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span className="capitalize text-blue-600">{orderCreated?.status}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <Link to="/profile" className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
                  View Orders
                </Link>
                <Link to="/" className="flex-1 btn-primary text-center">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
