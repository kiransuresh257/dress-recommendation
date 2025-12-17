import { Link } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function ProductCard({ product, showAddToCart = true, onQuickView }) {
  const { isAuthenticated } = useAuth();
  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [adding, setAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      return;
    }
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }

    setAdding(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/cart/add',
        { productId: product._id, quantity: 1, size: selectedSize },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowSuccess(true);
      window.dispatchEvent(new Event('cartUpdated'));
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="group bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="block relative">
        {/* Image Container */}
        <div className="relative h-80 bg-gray-100 overflow-hidden">
          <img
            src={product.images?.[0] || 'https://via.placeholder.com/400x600?text=No+Image'}
            alt={product.name}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isHovered ? 'scale-110' : 'scale-100'
            }`}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x600?text=No+Image';
            }}
          />
          
          {/* Discount Badge */}
          {product.discount && (
            <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
              {product.discount}% OFF
            </div>
          )}

          {/* Quick View Overlay */}
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className={`absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center transition-opacity duration-300 ${
                isHovered ? 'opacity-100' : 'opacity-0'
              } focus:outline-none`}
              aria-label={`Quick view ${product.name}`}
            >
              <span className="text-white font-semibold bg-white/20 backdrop-blur-sm px-6 py-2 rounded-full hover:bg-white/30 transition-colors">
                Quick View
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4">
        <Link to={`/product/${product._id}`}>
          <h3 className="font-semibold text-gray-800 mb-1 line-clamp-2 hover:text-primary-600 transition-colors">
            {product.name}
          </h3>
        </Link>
        
        <p className="text-sm text-gray-500 capitalize mb-2">{product.category}</p>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl font-bold text-gray-900">₹{product.price}</span>
          {product.originalPrice && (
            <span className="text-sm text-gray-400 line-through">₹{product.originalPrice}</span>
          )}
        </div>

        {/* Colors */}
        {product.colors && product.colors.length > 0 && (
          <div className="flex gap-1 mb-3">
            {product.colors.slice(0, 4).map((color, idx) => (
              <div
                key={idx}
                className="w-6 h-6 rounded-full border-2 border-gray-200"
                style={{
                  backgroundColor: color.toLowerCase().replace(/\s/g, ''),
                }}
                title={color}
              />
            ))}
            {product.colors.length > 4 && (
              <div className="w-6 h-6 rounded-full border-2 border-gray-200 flex items-center justify-center bg-gray-100 text-xs text-gray-600">
                +{product.colors.length - 4}
              </div>
            )}
          </div>
        )}

        {/* Action Section */}
        <div className="space-y-2">
          {showAddToCart && (
            <>
              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="flex gap-1 flex-wrap">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedSize(size);
                      }}
                      className={`px-3 py-1 text-sm border rounded transition-all ${
                        selectedSize === size
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-primary-600'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                disabled={adding || !isAuthenticated}
                className="w-full bg-primary-600 text-white py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {adding ? 'Adding...' : showSuccess ? '✓ Added!' : 'Add to Cart'}
              </button>
            </>
          )}

          {/* View Details Button (always available) */}
          <Link
            to={`/product/${product._id}`}
            className="block w-full text-center border border-primary-600 text-primary-600 py-2 rounded-lg font-medium hover:bg-primary-50 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
