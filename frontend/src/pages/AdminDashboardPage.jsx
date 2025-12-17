import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import APITester from '../components/APITester';

const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/400x600?text=No+Image';

const getProductImage = (images) => {
  if (Array.isArray(images)) {
    const valid = images.find((img) => typeof img === 'string' && img.trim().length > 0);
    if (valid) return valid;
  }
  return PLACEHOLDER_IMAGE;
};

const API_URL = import.meta.env.VITE_API_URL || '/api';

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAPITester, setShowAPITester] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    gender: 'female',
    category: 'maxi',
    fabric: 'cotton',
    price: '',
    occasions: [],
    styleTags: [],
    colors: [],
    sizes: [],
    measurements: { bust: { min: '', max: '' }, waist: { min: '', max: '' }, hip: { min: '', max: '' }, length: '' },
    description: '',
    images: ['', ''],
    inStock: true,
    featured: false
  });
  
  const femaleCategories = ['maxi', 'midi', 'mini', 'cocktail', 'evening-gown', 'sundress', 'dress', 'gown'];
  const maleCategories = ['shirt', 'formal-shirt', 'casual-shirt', 'polo', 't-shirt', 'pants', 'jeans', 'chinos', 'trousers', 'suit', 'blazer', 'jacket', 'kurta', 'sherwani'];
  const unisexCategories = ['casual', 'formal'];
  
  const getCategories = () => {
    if (formData.gender === 'male') return maleCategories;
    if (formData.gender === 'female') return femaleCategories;
    return unisexCategories;
  };
  const occasions = ['casual', 'party', 'formal', 'festive', 'wedding', 'cocktail', 'office', 'date-night'];
  const styles = ['elegant', 'casual', 'bohemian', 'modern', 'vintage', 'chic', 'romantic', 'edgy', 'minimalist', 'retro', 'professional', 'traditional', 'ethnic', 'feminine', 'flowy'];
  const colors = ['red', 'blue', 'green', 'black', 'white', 'pink', 'purple', 'yellow', 'orange', 'navy', 'grey', 'beige', 'gold', 'silver', 'champagne', 'maroon', 'teal', 'coral'];
  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const fabrics = ['cotton', 'silk', 'polyester', 'linen', 'chiffon', 'georgette', 'velvet', 'satin', 'wool', 'denim', 'rayon', 'jersey', 'lace', 'net', 'organza'];
  
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    
    fetchProducts();
    fetchStats();
  }, [page, searchTerm, selectedCategory, selectedGender]);
  
  const fetchProducts = async () => {
    try {
      const params = {
        page,
        limit: 12,
        ...(searchTerm && { search: searchTerm }),
        ...(selectedCategory && { category: selectedCategory }),
        ...(selectedGender && { gender: selectedGender })
      };
      
      const response = await axios.get(`${API_URL}/products`, { params });
      setProducts(response.data.data);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/products/stats/summary`);
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };
  
  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(`${API_URL}/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchProducts();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete product');
    }
  };
  
  const toggleStock = async (product) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put(
        `${API_URL}/products/${product._id}`,
        { ...product, inStock: !product.inStock },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update stock');
    }
  };
  
  const [formErrors, setFormErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.price || parseFloat(formData.price) <= 0) errors.price = 'Valid price is required';
    if (formData.occasions.length === 0) errors.occasions = 'At least one occasion is required';
    if (formData.styleTags.length === 0) errors.styleTags = 'At least one style tag is required';
    if (formData.colors.length === 0) errors.colors = 'At least one color is required';
    if (formData.sizes.length === 0) errors.sizes = 'At least one size is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.measurements.bust.min || !formData.measurements.bust.max) errors.measurements = 'All measurements are required';
    if (!formData.measurements.waist.min || !formData.measurements.waist.max) errors.measurements = 'All measurements are required';
    if (!formData.measurements.hip.min || !formData.measurements.hip.max) errors.measurements = 'All measurements are required';
    if (!formData.measurements.length) errors.measurements = 'Length measurement is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    
    if (!validateForm()) {
      setErrorMessage('Please fix the form errors before submitting.');
      return;
    }
    
    setSubmitLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        measurements: {
          bust: { min: parseFloat(formData.measurements.bust.min), max: parseFloat(formData.measurements.bust.max) },
          waist: { min: parseFloat(formData.measurements.waist.min), max: parseFloat(formData.measurements.waist.max) },
          hip: { min: parseFloat(formData.measurements.hip.min), max: parseFloat(formData.measurements.hip.max) },
          length: parseFloat(formData.measurements.length)
        },
        images: formData.images.filter(img => img.trim() !== '')
      };
      
      await axios.post(`${API_URL}/products`, productData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowAddModal(false);
      setFormData({
        name: '',
        gender: 'female',
        category: 'maxi',
        price: '',
        occasions: [],
        styleTags: [],
        colors: [],
        sizes: [],
        measurements: { bust: { min: '', max: '' }, waist: { min: '', max: '' }, hip: { min: '', max: '' }, length: '' },
        description: '',
        images: ['', ''],
        inStock: true,
        featured: false
      });
      setFormErrors({});
      fetchProducts();
      fetchStats();
      setSuccessMessage('Product added successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Failed to add product');
    } finally {
      setSubmitLoading(false);
    }
  };
  
  const toggleArrayItem = (array, item) => {
    return array.includes(item) ? array.filter(i => i !== item) : [...array, item];
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      gender: product.gender,
      category: product.category,
      price: product.price,
      occasions: product.occasions,
      styleTags: product.styleTags,
      colors: product.colors,
      sizes: product.sizes,
      measurements: {
        bust: { min: product.measurements.bust.min, max: product.measurements.bust.max },
        waist: { min: product.measurements.waist.min, max: product.measurements.waist.max },
        hip: { min: product.measurements.hip.min, max: product.measurements.hip.max },
        length: product.measurements.length
      },
      description: product.description,
      images: product.images.length >= 2 ? product.images : [...product.images, ''],
      inStock: product.inStock,
      featured: product.featured
    });
    setShowEditModal(true);
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('adminToken');
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        measurements: {
          bust: { min: parseFloat(formData.measurements.bust.min), max: parseFloat(formData.measurements.bust.max) },
          waist: { min: parseFloat(formData.measurements.waist.min), max: parseFloat(formData.measurements.waist.max) },
          hip: { min: parseFloat(formData.measurements.hip.min), max: parseFloat(formData.measurements.hip.max) },
          length: parseFloat(formData.measurements.length)
        },
        images: formData.images.filter(img => img.trim() !== '')
      };
      
      await axios.put(`${API_URL}/products/${editingProduct._id}`, productData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowEditModal(false);
      setEditingProduct(null);
      setFormData({
        name: '',
        gender: 'female',
        category: 'maxi',
        price: '',
        occasions: [],
        styleTags: [],
        colors: [],
        sizes: [],
        measurements: { bust: { min: '', max: '' }, waist: { min: '', max: '' }, hip: { min: '', max: '' }, length: '' },
        description: '',
        images: ['', ''],
        inStock: true,
        featured: false
      });
      fetchProducts();
      fetchStats();
      alert('Product updated successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update product');
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Manage products and configurations</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => navigate('/admin/orders')} className="btn-secondary">
                📦 Manage Orders
              </button>
              <button onClick={() => setShowAddModal(true)} className="btn-primary">
                + Add Product
              </button>
              <button onClick={() => setShowAPITester(true)} className="btn-secondary">
                🧪 Test APIs
              </button>
              <button onClick={handleLogout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
          {/* Success/Error Messages */}
          {successMessage && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {successMessage}
              </p>
            </div>
          )}
          {errorMessage && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800 flex items-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {errorMessage}
              </p>
            </div>
          )}
        </div>
      </header>
      
      {/* Stats */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-primary-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">Total Products</div>
                <div className="text-3xl font-bold text-primary-600">{stats ? (typeof stats.total === 'number' ? stats.total : 0) : '...'}</div>
              </div>
              <div className="p-3 bg-primary-100 rounded-full">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">In Stock</div>
                <div className="text-3xl font-bold text-green-600">{stats ? stats.inStock || 0 : '...'}</div>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">Out of Stock</div>
                <div className="text-3xl font-bold text-red-600">{stats ? stats.outOfStock || 0 : '...'}</div>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">Categories</div>
                <div className="text-3xl font-bold text-blue-600">{stats ? (Array.isArray(stats.byCategory) ? stats.byCategory.length : 0) : '...'}</div>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="min-w-[150px]">
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Genders</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>
            <div className="min-w-[200px]">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Categories</option>
                {[...femaleCategories, ...maleCategories, ...unisexCategories].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
      
      {/* Products Table */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="text-gray-500">Loading products...</div>
            </div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-gray-500">No products found</div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {products.map((product) => (
                      <tr key={product._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <img
                              src={getProductImage(product.images)}
                              alt={product.name}
                              className="w-12 h-12 rounded object-cover"
                              onError={(e) => {
                                e.currentTarget.src = PLACEHOLDER_IMAGE;
                              }}
                            />
                            <div className="ml-4">
                              <div className="font-medium text-gray-900">{product.name}</div>
                              <div className="text-sm text-gray-500">{product.occasions.join(', ')}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 capitalize">{product.category}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">₹{product.price}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleStock(product)}
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              product.inStock
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {product.inStock ? 'In Stock' : 'Out of Stock'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(product._id)}
                              className="text-red-600 hover:text-red-800 font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Page {page} of {totalPages}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-100"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Add New Product</h2>
                <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
              </div>
              
              <form onSubmit={handleAddProduct} className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Product Name *</label>
                    <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Gender *</label>
                    <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value, category: e.target.value === 'male' ? 'shirt' : e.target.value === 'female' ? 'maxi' : 'casual'})} className="w-full px-3 py-2 border rounded-lg">
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="unisex">Unisex</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category *</label>
                    <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                      {getCategories().map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Fabric Type *</label>
                    <select value={formData.fabric} onChange={(e) => setFormData({...formData, fabric: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                      {fabrics.map(fab => <option key={fab} value={fab}>{fab.charAt(0).toUpperCase() + fab.slice(1)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Price (₹) *</label>
                    <input type="number" required value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Length (cm) *</label>
                    <input type="number" required value={formData.measurements.length} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, length: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                </div>
                
                {/* Measurements */}
                <div>
                  <label className="block text-sm font-medium mb-2">Measurements (cm) *</label>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Bust (min-max)</div>
                      <div className="flex gap-2">
                        <input type="number" required placeholder="Min" value={formData.measurements.bust.min} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, bust: {...formData.measurements.bust, min: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                        <input type="number" required placeholder="Max" value={formData.measurements.bust.max} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, bust: {...formData.measurements.bust, max: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Waist (min-max)</div>
                      <div className="flex gap-2">
                        <input type="number" required placeholder="Min" value={formData.measurements.waist.min} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, waist: {...formData.measurements.waist, min: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                        <input type="number" required placeholder="Max" value={formData.measurements.waist.max} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, waist: {...formData.measurements.waist, max: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Hip (min-max)</div>
                      <div className="flex gap-2">
                        <input type="number" required placeholder="Min" value={formData.measurements.hip.min} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, hip: {...formData.measurements.hip, min: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                        <input type="number" required placeholder="Max" value={formData.measurements.hip.max} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, hip: {...formData.measurements.hip, max: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Occasions */}
                <div>
                  <label className="block text-sm font-medium mb-2">Occasions *</label>
                  <div className="flex flex-wrap gap-2">
                    {occasions.map(occ => (
                      <button key={occ} type="button" onClick={() => setFormData({...formData, occasions: toggleArrayItem(formData.occasions, occ)})} className={`px-3 py-1 rounded-full text-sm ${formData.occasions.includes(occ) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{occ}</button>
                    ))}
                  </div>
                  {formErrors.occasions && <p className="text-xs text-red-600 mt-1">{formErrors.occasions}</p>}
                </div>
                
                {/* Styles */}
                <div>
                  <label className="block text-sm font-medium mb-2">Style Tags *</label>
                  <div className="flex flex-wrap gap-2">
                    {styles.map(style => (
                      <button key={style} type="button" onClick={() => setFormData({...formData, styleTags: toggleArrayItem(formData.styleTags, style)})} className={`px-3 py-1 rounded-full text-sm ${formData.styleTags.includes(style) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{style}</button>
                    ))}
                  </div>
                </div>
                
                {/* Colors */}
                <div>
                  <label className="block text-sm font-medium mb-2">Colors *</label>
                  <div className="flex flex-wrap gap-2">
                    {colors.map(color => (
                      <button key={color} type="button" onClick={() => setFormData({...formData, colors: toggleArrayItem(formData.colors, color)})} className={`px-3 py-1 rounded-full text-sm capitalize ${formData.colors.includes(color) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{color}</button>
                    ))}
                  </div>
                </div>
                
                {/* Sizes */}
                <div>
                  <label className="block text-sm font-medium mb-2">Sizes *</label>
                  <div className="flex gap-2">
                    {sizes.map(size => (
                      <button key={size} type="button" onClick={() => setFormData({...formData, sizes: toggleArrayItem(formData.sizes, size)})} className={`px-4 py-2 rounded-lg ${formData.sizes.includes(size) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{size}</button>
                    ))}
                  </div>
                </div>
                
                {/* Images */}
                <div>
                  <label className="block text-sm font-medium mb-2">Image URLs</label>
                  <input type="url" placeholder="Image URL 1" value={formData.images[0]} onChange={(e) => setFormData({...formData, images: [e.target.value, formData.images[1]]})} className="w-full px-3 py-2 border rounded-lg mb-2" />
                  <input type="url" placeholder="Image URL 2" value={formData.images[1]} onChange={(e) => setFormData({...formData, images: [formData.images[0], e.target.value]})} className="w-full px-3 py-2 border rounded-lg" />
                </div>
                
                {/* Description */}
                <div>
                  <label className="block text-sm font-medium mb-2">Description *</label>
                  <textarea 
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})} 
                    rows="3" 
                    required
                    className={`w-full px-3 py-2 border rounded-lg ${formErrors.description ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-primary-500'}`}
                  ></textarea>
                  {formErrors.description && <p className="text-xs text-red-600 mt-1">{formErrors.description}</p>}
                </div>
                
                {/* Checkboxes */}
                <div className="flex gap-6">
                  <label className="flex items-center">
                    <input type="checkbox" checked={formData.inStock} onChange={(e) => setFormData({...formData, inStock: e.target.checked})} className="mr-2" />
                    In Stock
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" checked={formData.featured} onChange={(e) => setFormData({...formData, featured: e.target.checked})} className="mr-2" />
                    Featured
                  </label>
                </div>
                
                {/* Error Display */}
                {errorMessage && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800">{errorMessage}</p>
                  </div>
                )}
                
                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} disabled={submitLoading} className="flex-1 btn-secondary disabled:opacity-50">Cancel</button>
                  <button type="submit" disabled={submitLoading} className="flex-1 btn-primary disabled:opacity-50 flex items-center justify-center">
                    {submitLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Adding...
                      </>
                    ) : (
                      'Add Product'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditModal && editingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-2xl font-bold mb-6">Edit Product</h3>
              <form onSubmit={handleUpdateProduct} className="space-y-6">
                {/* Same form as Add Product */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Product Name *</label>
                    <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Gender *</label>
                    <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value, category: e.target.value === 'male' ? 'shirt' : e.target.value === 'female' ? 'maxi' : 'casual'})} className="w-full px-3 py-2 border rounded-lg">
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="unisex">Unisex</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category *</label>
                    <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                      {getCategories().map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Price (₹) *</label>
                    <input type="number" required value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Length (cm) *</label>
                    <input type="number" required value={formData.measurements.length} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, length: e.target.value}})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Measurements (cm) *</label>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Bust/Chest (min-max)</div>
                      <div className="flex gap-2">
                        <input type="number" required placeholder="Min" value={formData.measurements.bust.min} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, bust: {...formData.measurements.bust, min: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                        <input type="number" required placeholder="Max" value={formData.measurements.bust.max} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, bust: {...formData.measurements.bust, max: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Waist (min-max)</div>
                      <div className="flex gap-2">
                        <input type="number" required placeholder="Min" value={formData.measurements.waist.min} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, waist: {...formData.measurements.waist, min: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                        <input type="number" required placeholder="Max" value={formData.measurements.waist.max} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, waist: {...formData.measurements.waist, max: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-600 mb-1">Hip (min-max)</div>
                      <div className="flex gap-2">
                        <input type="number" required placeholder="Min" value={formData.measurements.hip.min} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, hip: {...formData.measurements.hip, min: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                        <input type="number" required placeholder="Max" value={formData.measurements.hip.max} onChange={(e) => setFormData({...formData, measurements: {...formData.measurements, hip: {...formData.measurements.hip, max: e.target.value}}})} className="w-full px-3 py-2 border rounded-lg" />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Occasions *</label>
                  <div className="flex flex-wrap gap-2">
                    {occasions.map(occ => (
                      <button key={occ} type="button" onClick={() => setFormData({...formData, occasions: toggleArrayItem(formData.occasions, occ)})} className={`px-3 py-1 rounded-full text-sm ${formData.occasions.includes(occ) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{occ}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Style Tags *</label>
                  <div className="flex flex-wrap gap-2">
                    {styles.map(style => (
                      <button key={style} type="button" onClick={() => setFormData({...formData, styleTags: toggleArrayItem(formData.styleTags, style)})} className={`px-3 py-1 rounded-full text-sm ${formData.styleTags.includes(style) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{style}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Colors *</label>
                  <div className="flex flex-wrap gap-2">
                    {colors.map(color => (
                      <button key={color} type="button" onClick={() => setFormData({...formData, colors: toggleArrayItem(formData.colors, color)})} className={`px-3 py-1 rounded-full text-sm ${formData.colors.includes(color) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{color}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Sizes *</label>
                  <div className="flex gap-2">
                    {sizes.map(size => (
                      <button key={size} type="button" onClick={() => setFormData({...formData, sizes: toggleArrayItem(formData.sizes, size)})} className={`px-4 py-2 rounded text-sm ${formData.sizes.includes(size) ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>{size}</button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Image URL 1 *</label>
                    <input type="url" required value={formData.images[0] || ''} onChange={(e) => setFormData({...formData, images: [e.target.value, formData.images[1] || '']})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Image URL 2</label>
                    <input type="url" value={formData.images[1] || ''} onChange={(e) => setFormData({...formData, images: [formData.images[0], e.target.value]})} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description *</label>
                  <textarea required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="3" className="w-full px-3 py-2 border rounded-lg"></textarea>
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={formData.inStock} onChange={(e) => setFormData({...formData, inStock: e.target.checked})} className="rounded" />
                    In Stock
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={formData.featured} onChange={(e) => setFormData({...formData, featured: e.target.checked})} className="rounded" />
                    Featured
                  </label>
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => { setShowEditModal(false); setEditingProduct(null); }} className="flex-1 btn-secondary">Cancel</button>
                  <button type="submit" className="flex-1 btn-primary">Update Product</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* API Tester Modal */}
      {showAPITester && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto relative">
            <button 
              onClick={() => setShowAPITester(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl z-10"
            >
              ×
            </button>
            <APITester />
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
