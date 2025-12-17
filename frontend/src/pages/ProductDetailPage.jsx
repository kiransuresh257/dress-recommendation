import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [adding, setAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchProduct() {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`/api/products/${id}`);
        if (active) {
          setProduct(response.data?.data || null);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load product');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProduct();
    return () => { active = false; };
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      return;
    }
    if (!selectedSize && product?.sizes?.length) {
      alert('Please select a size');
      return;
    }
    setAdding(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/cart/add', {
        productId: product._id,
        quantity: 1,
        size: selectedSize || null,
      }, { headers: { Authorization: `Bearer ${token}` } });
      setShowSuccess(true);
      window.dispatchEvent(new Event('cartUpdated'));
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (err) {
      alert('Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center">
        <p className="text-red-600 mb-4">{error || 'Product not found'}</p>
        <button onClick={() => navigate(-1)} className="px-4 py-2 rounded bg-primary-600 text-white hover:bg-primary-700">Go Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="text-sm text-gray-600 hover:text-gray-800">← Back</button>
        <Link to="/" className="text-sm text-primary-600 hover:text-primary-700">Home</Link>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Images */}
        <div>
          <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden mb-4">
            <img
              src={product.images?.[0] || 'https://via.placeholder.com/600x800?text=No+Image'}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://via.placeholder.com/600x800?text=No+Image'; }}
            />
          </div>
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((img, idx) => (
                <div key={idx} className="aspect-square bg-gray-100 rounded overflow-hidden">
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 2}`}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Image'; }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-3xl font-semibold mb-2">{product.name}</h1>
          <p className="text-gray-500 mb-4 capitalize">{product.category}</p>

          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold">₹{product.price}</span>
            {product.originalPrice && <span className="text-gray-400 line-through">₹{product.originalPrice}</span>}
            {product.discount && (
              <span className="text-sm bg-red-500 text-white px-2 py-1 rounded-full">{product.discount}% OFF</span>
            )}
          </div>

            {/* Colors */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Colors</h3>
                <div className="flex gap-2 flex-wrap">
                  {product.colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="w-8 h-8 rounded-full border border-gray-300"
                      style={{ backgroundColor: color.toLowerCase().replace(/\s/g, '') }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}

          {/* Sizes */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Select Size</h3>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-sm border rounded transition ${
                      selectedSize === size
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-primary-600'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {product.description && (
            <div className="prose max-w-none mb-8">
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleAddToCart}
              disabled={adding || !isAuthenticated}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {adding ? 'Adding…' : showSuccess ? '✓ Added!' : 'Add to Cart'}
            </button>
            <button
              onClick={() => navigate('/products')}
              className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>

      {/* Related stub */}
      <div className="mt-16">
        <h2 className="text-xl font-semibold mb-4">Related Products</h2>
        <p className="text-sm text-gray-500">Coming soon…</p>
      </div>
    </div>
  );
}

export default ProductDetailPage;
