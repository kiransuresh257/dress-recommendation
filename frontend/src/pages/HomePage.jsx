import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

function HomePage() {
  const { user, isAuthenticated, logout } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const carouselSlides = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200',
      title: 'Find Your Perfect Style',
      subtitle: 'Personalized dress recommendations through our smart questionnaire',
      description: 'Answer a few questions about your measurements, style preferences, and occasion to discover dresses that are perfect for you.',
      cta: 'Start Questionnaire',
      link: '/recommend',
      features: ['📋 Smart Questionnaire', '📏 Perfect Fit Guarantee', '✨ Style Personalization']
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200',
      title: 'Summer Collection 2025',
      subtitle: 'Discover the latest trends',
      description: 'Explore our curated collection of stunning summer dresses for every occasion.',
      cta: 'Shop Now',
      link: '/products?category=dresses',
      features: null
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200',
      title: 'Exclusive Ethnic Wear',
      subtitle: 'Traditional elegance meets modern style',
      description: 'Celebrate your culture with our beautiful collection of ethnic wear.',
      cta: 'Explore Collection',
      link: '/products?category=ethnic',
      features: null
    },
    {
      id: 4,
      image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1200',
      title: 'New Arrivals',
      subtitle: 'Fresh styles just for you',
      description: 'Be the first to shop our latest collection of trendy outfits.',
      cta: 'See What\'s New',
      link: '/products',
      features: null
    }
  ];

  useEffect(() => {
    if (isAuthenticated) {
      fetchCartCount();
    }
    fetchFeaturedProducts();
    
    // Listen for cart updates
    const handleCartUpdate = () => {
      if (isAuthenticated) fetchCartCount();
    };
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, [isAuthenticated]);

  // Auto-advance carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(timer);
  }, [carouselSlides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/cart', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const items = response.data.data.cart.items || [];
      setCartCount(items.reduce((sum, item) => sum + item.quantity, 0));
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      // Get random 6 products as featured
      const products = response.data.data || [];
      const featured = products.sort(() => 0.5 - Math.random()).slice(0, 6);
      setFeaturedProducts(featured);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setFeaturedProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { name: 'Tops', icon: '👕', color: 'bg-blue-100' },
    { name: 'Dresses', icon: '👗', color: 'bg-pink-100' },
    { name: 'Bottoms', icon: '👖', color: 'bg-purple-100' },
    { name: 'Outerwear', icon: '🧥', color: 'bg-green-100' },
    { name: 'Ethnic', icon: '🥻', color: 'bg-orange-100' },
    { name: 'Activewear', icon: '🏃', color: 'bg-red-100' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <span className="text-3xl">👗</span>
              <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-pink-600 bg-clip-text text-transparent">
                SmartDress
              </span>
            </Link>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-8">
              <Link to="/products" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
                Shop All
              </Link>
              <Link to="/products?gender=Female" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
                Women
              </Link>
              <Link to="/products?gender=Male" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
                Men
              </Link>
              <Link to="/recommend" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
                Recommend
              </Link>
            </nav>

            {/* Right Section */}
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/cart"
                    className="relative text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                  <div className="relative group/profile">
                    <button className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-primary-600 font-medium">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="hidden md:inline">{user?.firstName}</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    <div className="absolute right-0 mt-0 w-48 bg-white rounded-lg shadow-lg py-2 opacity-0 invisible group-hover/profile:opacity-100 group-hover/profile:visible transition-all duration-200 ease-in-out">
                      <Link to="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">My Profile</Link>
                      <Link to="/profile?tab=orders" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">My Orders</Link>
                      <button onClick={logout} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 transition-colors">Logout</button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium">
                    Login
                  </Link>
                  <Link to="/register" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium transition-colors">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Carousel with Questionnaire */}
      <section className="relative w-full h-[600px] overflow-hidden bg-gray-900">
        {/* Slides */}
        <div className="relative w-full h-full">
          {carouselSlides.map((slide, index) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Background Image with Overlay */}
              <div className="absolute inset-0">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent"></div>
              </div>

              {/* Content */}
              <div className="relative z-10 h-full flex items-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                  <div className="max-w-3xl">
                    <h2 className="text-4xl md:text-6xl font-bold text-white mb-4 animate-fadeIn">
                      {slide.title}
                    </h2>
                    <p className="text-xl md:text-2xl text-gray-200 mb-4 animate-fadeIn">
                      {slide.subtitle}
                    </p>
                    <p className="text-base md:text-lg text-gray-300 mb-6 animate-fadeIn max-w-2xl">
                      {slide.description}
                    </p>
                    
                    {/* Features for AI slides */}
                    {slide.features && (
                      <div className="flex flex-wrap gap-3 mb-8 animate-fadeIn">
                        {slide.features.map((feature, idx) => (
                          <span
                            key={idx}
                            className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-white border border-white/30"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    <Link
                      to={slide.link}
                      className="inline-block px-10 py-4 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white text-lg font-semibold rounded-lg transition-all transform hover:scale-105 shadow-2xl"
                    >
                      {slide.cta}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all"
          aria-label="Previous slide"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-3 rounded-full transition-all"
          aria-label="Next slide"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Dots Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-3">
          {carouselSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`transition-all rounded-full ${
                index === currentSlide
                  ? 'w-8 h-3 bg-white'
                  : 'w-3 h-3 bg-white/50 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${cat.name}`}
              className={`${cat.color} rounded-xl p-6 text-center hover:shadow-lg transition-all transform hover:-translate-y-1`}
            >
              <div className="text-4xl mb-3">{cat.icon}</div>
              <h3 className="font-semibold text-gray-900">{cat.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
          <Link to="/products" className="text-primary-600 hover:text-primary-700 font-semibold flex items-center gap-1">
            View All
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Features */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Why Choose SmartDress?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🤖</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Questionnaire based Recommendations</h3>
              <p className="text-gray-600">
                Get personalized suggestions based on your measurements, preferences, and style.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📏</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Perfect Fit Guarantee</h3>
              <p className="text-gray-600">
                Our smart algorithm ensures every recommendation matches your body type perfectly.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✨</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Style Match</h3>
              <p className="text-gray-600">
                Find dresses that complement your skin tone, color preferences, and occasion.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary-600 to-pink-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Wardrobe?</h2>
          <p className="text-xl text-primary-50 mb-8">
            Join thousands of satisfied customers who found their perfect style with Our App
          </p>
          <Link
            to={isAuthenticated ? "/recommend" : "/register"}
            className="inline-block px-8 py-4 bg-white text-primary-600 text-lg rounded-lg hover:bg-gray-100 font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            {isAuthenticated ? "Get Started Now" : "Sign Up Free"}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-4">© 2025 SmartDress. All rights reserved.</p>
          <div className="flex justify-center gap-4">
            <Link to="/admin/login" className="text-sm hover:text-white transition-colors">
              Admin Login
            </Link>
          </div>
        </div>
      </footer>

      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-3xl rounded-xl shadow-xl overflow-hidden animate-fadeIn">
            <div className="flex">
              <div className="w-1/2 bg-gray-100 p-4 flex items-center justify-center">
                <img
                  src={quickViewProduct.images?.[0] || 'https://via.placeholder.com/500x700?text=No+Image'}
                  alt={quickViewProduct.name}
                  className="h-[420px] w-full object-cover rounded-lg"
                />
              </div>
              <div className="w-1/2 p-6 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 pr-4 line-clamp-2">
                    {quickViewProduct.name}
                  </h3>
                  <button
                    onClick={() => setQuickViewProduct(null)}
                    className="text-gray-400 hover:text-gray-600"
                    aria-label="Close quick view"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl font-bold text-gray-900">₹{quickViewProduct.price}</span>
                  {quickViewProduct.originalPrice && (
                    <span className="text-sm text-gray-400 line-through">₹{quickViewProduct.originalPrice}</span>
                  )}
                  {quickViewProduct.discount && (
                    <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full font-semibold">
                      {quickViewProduct.discount}% OFF
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-4 line-clamp-4">
                  {quickViewProduct.description || 'No description available.'}
                </p>
                {quickViewProduct.colors?.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-gray-500 mb-2">Colors</div>
                    <div className="flex gap-1">
                      {quickViewProduct.colors.slice(0,5).map((c,i)=>(
                        <div key={i} className="w-6 h-6 rounded-full border" style={{backgroundColor: c.toLowerCase()}} title={c}></div>
                      ))}
                    </div>
                  </div>
                )}
                {quickViewProduct.sizes?.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-gray-500 mb-2">Available Sizes</div>
                    <div className="flex flex-wrap gap-2">
                      {quickViewProduct.sizes.map(s => (
                        <span key={s} className="px-3 py-1 text-xs border rounded-md bg-white">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-auto flex gap-3">
                  <Link
                    to={`/product/${quickViewProduct._id}`}
                    className="flex-1 text-center px-4 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
                    onClick={() => setQuickViewProduct(null)}
                  >
                    View Details
                  </Link>
                  <button
                    onClick={() => setQuickViewProduct(null)}
                    className="px-4 py-3 border rounded-lg text-gray-700 hover:bg-gray-100"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
