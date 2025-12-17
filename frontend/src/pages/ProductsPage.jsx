import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    gender: searchParams.get('gender') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    occasion: searchParams.get('occasion') || '',
    color: searchParams.get('color') || '',
    fabric: searchParams.get('fabric') || '',
  });
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState([0, 10000]);

  // Friendly categories shown in UI
  const categories = ['Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Ethnic', 'Activewear'];
  // Supported occasions per backend model
  const occasions = ['Casual', 'Formal', 'Party', 'Office', 'Wedding', 'Festive', 'Cocktail', 'Date Night'];

  // Map friendly categories to backend category enums
  const categoryMap = {
    Tops: ['shirt', 'formal-shirt', 'casual-shirt', 'polo', 't-shirt'],
    Bottoms: ['pants', 'jeans', 'chinos', 'trousers'],
    Dresses: ['dress', 'gown', 'maxi', 'midi', 'mini', 'cocktail', 'evening-gown', 'sundress'],
    Outerwear: ['jacket', 'blazer', 'suit'],
    Ethnic: ['kurta', 'sherwani'],
    Activewear: [], // no explicit activewear categories in backend enum
  };
  const colors = ['Red', 'Blue', 'Black', 'White', 'Green', 'Yellow', 'Pink', 'Grey', 'Brown'];
  const fabrics = ['Cotton', 'Silk', 'Polyester', 'Linen', 'Chiffon', 'Georgette', 'Velvet', 'Satin', 'Wool', 'Denim'];

  useEffect(() => {
    fetchProducts();
  }, [filters, sortBy, searchQuery]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/products');
      let filtered = response.data.data || [];

      // Apply search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.category?.toLowerCase().includes(query) ||
          p.styleTags?.some(tag => tag.toLowerCase().includes(query))
        );
      }

      // Apply filters
      if (filters.category) {
        const mapped = categoryMap[filters.category] || [filters.category.toLowerCase()];
        if (mapped.length > 0) {
          filtered = filtered.filter(p => mapped.includes((p.category || '').toLowerCase()));
        } else {
          // If category maps to no backend values (e.g., Activewear), show none
          filtered = [];
        }
      }
      if (filters.gender) {
        const g = filters.gender.toLowerCase();
        filtered = filtered.filter(p => {
          const pg = (p.gender || '').toLowerCase();
          return pg === g || pg === 'unisex';
        });
      }
      if (filters.occasion) {
        const occ = filters.occasion.toLowerCase().replace(/\s+/g, '-');
        // Map 'Date Night' -> 'date-night' to match backend enum style
        filtered = filtered.filter(p => p.occasions?.some(o => o.toLowerCase() === occ));
      }
      if (filters.color) {
        filtered = filtered.filter(p => p.colors?.some(c => c.toLowerCase() === filters.color.toLowerCase()));
      }
      if (filters.fabric) {
        filtered = filtered.filter(p => p.fabric?.toLowerCase() === filters.fabric.toLowerCase());
      }
      if (filters.minPrice) {
        filtered = filtered.filter(p => p.price >= parseInt(filters.minPrice));
      }
      if (filters.maxPrice) {
        filtered = filtered.filter(p => p.price <= parseInt(filters.maxPrice));
      }

      // Apply sorting
      if (sortBy === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortBy === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sortBy === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      }

      setProducts(filtered);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    // Update URL params
    const params = new URLSearchParams();
    Object.keys(newFilters).forEach(k => {
      if (newFilters[k]) params.set(k, newFilters[k]);
    });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      gender: '',
      minPrice: '',
      maxPrice: '',
      occasion: '',
      color: '',
      fabric: '',
    });
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">All Products</h1>
              <p className="text-gray-600 mt-1">{products.length} products found</p>
            </div>
          </div>
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search products by name, category, or style..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <svg
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-bold text-lg">Filters</h2>
                <button
                  onClick={clearFilters}
                  className="text-sm text-primary-600 hover:underline"
                >
                  Clear All
                </button>
              </div>

              {/* Gender Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Gender</h3>
                <div className="space-y-2">
                  {['Male', 'Female', 'Unisex'].map(gender => (
                    <label key={gender} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        checked={filters.gender === gender}
                        onChange={() => updateFilter('gender', gender)}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span className="ml-2 text-gray-700">{gender}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Category</h3>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <label key={cat} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="category"
                        checked={filters.category === cat}
                        onChange={() => updateFilter('category', cat)}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span className="ml-2 text-gray-700">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Occasion Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Occasion</h3>
                <div className="space-y-2">
                  {occasions.map(occ => (
                    <label key={occ} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="occasion"
                        checked={filters.occasion === occ}
                        onChange={() => updateFilter('occasion', occ)}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span className="ml-2 text-gray-700">{occ}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Color Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Color</h3>
                <div className="grid grid-cols-4 gap-2">
                  {colors.map(color => (
                    <button
                      key={color}
                      onClick={() => updateFilter('color', filters.color === color ? '' : color)}
                      className={`w-10 h-10 rounded-full border-2 transition-all ${
                        filters.color === color ? 'border-primary-600 scale-110' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color.toLowerCase() }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Fabric Filter */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Fabric Type</h3>
                <div className="space-y-2">
                  {fabrics.map(fabric => (
                    <label key={fabric} className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="fabric"
                        checked={filters.fabric === fabric}
                        onChange={() => updateFilter('fabric', fabric)}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span className="ml-2 text-gray-700">{fabric}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Price Range</h3>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => updateFilter('minPrice', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) => updateFilter('maxPrice', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Sort Bar */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex justify-between items-center">
              <span className="text-gray-600">{products.length} Products</span>
              <div className="flex items-center gap-2">
                <label className="text-gray-700">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your filters</p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="bg-white w-full max-w-3xl rounded-xl shadow-xl overflow-hidden">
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

export default ProductsPage;
