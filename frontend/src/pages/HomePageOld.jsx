import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

function HomePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCartCount();
    }

    // Listen for cart updates from other pages
    const handleCartUpdate = () => {
      if (isAuthenticated) {
        fetchCartCount();
      }
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, [isAuthenticated]);

  const fetchCartCount = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/cart');
      const items = response.data.data.cart.items || [];
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-primary-600">Smart Dress</h1>
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/cart"
                    className="relative text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    <span className="text-2xl">🛒</span>
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                  <span className="text-sm text-gray-700">
                    Welcome, <span className="font-semibold">{user?.firstName}</span>!
                  </span>
                  <Link
                    to="/profile"
                    className="text-sm text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    My Profile
                  </Link>
                  <button
                    onClick={logout}
                    className="text-sm text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm text-gray-600 hover:text-primary-600 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Sign Up
                  </Link>
                </>
              )}
              <Link
                to="/admin/login"
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
              >
                Admin
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Find Your Perfect Outfit
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Get personalized clothing recommendations for men and women based on your measurements, style preferences, and occasion. Our smart system finds the perfect match for you.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="card">
              <div className="text-4xl mb-4">📏</div>
              <h3 className="text-xl font-semibold mb-2">Perfect Fit</h3>
              <p className="text-gray-600">
                Get recommendations based on your exact measurements
              </p>
            </div>
            <div className="card">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-semibold mb-2">Your Style</h3>
              <p className="text-gray-600">
                Match your personal style and color preferences
              </p>
            </div>
            <div className="card">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-semibold mb-2">Budget Friendly</h3>
              <p className="text-gray-600">
                Find perfect outfits within your budget
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <Link to="/recommend" className="btn-primary inline-block text-lg">
            Get Started →
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-gray-600">
          <p>© 2025 Smart Dress Recommendation System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
