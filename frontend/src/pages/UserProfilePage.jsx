import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

export default function UserProfilePage() {
  const navigate = useNavigate();
  // Auth context values are destructured below after loading state
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Profile form
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  
  // Measurements form
  const [measurements, setMeasurements] = useState({
    bust: '',
    waist: '',
    hip: '',
    height: '',
  });
  
  // Preferences form
  const [preferences, setPreferences] = useState({
    skinTone: '',
    preferredStyles: [],
    preferredColors: [],
    preferredOccasions: [],
    budgetRange: { min: 1000, max: 5000 },
  });
  
  // Addresses and orders
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'home',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    isDefault: false,
  });

  // Get loading state from auth context
  const { user, isAuthenticated, logout, updateUserProfile, updateMeasurements, updatePreferences, loading: authLoading } = useAuth();

  useEffect(() => {
    // Wait for auth to finish loading before redirecting
    if (authLoading) return;
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
      
      if (user.profile?.measurements) {
        setMeasurements(user.profile.measurements);
      }
      
      if (user.profile) {
        setPreferences({
          skinTone: user.profile.skinTone || '',
          preferredStyles: user.profile.preferredStyles || [],
          preferredColors: user.profile.preferredColors || [],
          preferredOccasions: user.profile.preferredOccasions || [],
          budgetRange: user.profile.budgetRange || { min: 1000, max: 5000 },
        });
      }
      
      setAddresses(user.addresses || []);
    }
    
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [user, isAuthenticated, authLoading, navigate, activeTab]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      // API returns data as array directly, not as { orders: [...] }
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setOrders([]);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    const result = await updateUserProfile(profileData);
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } else {
      setMessage({ type: 'error', text: result.message });
    }
    
    setLoading(false);
  };

  const handleMeasurementsUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    const result = await updateMeasurements(measurements);
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Measurements updated successfully!' });
    } else {
      setMessage({ type: 'error', text: result.message });
    }
    
    setLoading(false);
  };

  const handlePreferencesUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    const result = await updatePreferences(preferences);
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Preferences updated successfully!' });
    } else {
      setMessage({ type: 'error', text: result.message });
    }
    
    setLoading(false);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('/api/users/addresses', newAddress);
      setAddresses(response.data.data);
      setShowAddressModal(false);
      setNewAddress({
        label: 'home',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India',
        isDefault: false,
      });
      setMessage({ type: 'success', text: 'Address added successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to add address' });
    }
    
    setLoading(false);
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;
    
    try {
      const response = await axios.delete(`/api/users/addresses/${addressId}`);
      setAddresses(response.data.data);
      setMessage({ type: 'success', text: 'Address deleted successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete address' });
    }
  };

  const toggleStyle = (style) => {
    setPreferences(prev => ({
      ...prev,
      preferredStyles: prev.preferredStyles.includes(style)
        ? prev.preferredStyles.filter(s => s !== style)
        : [...prev.preferredStyles, style]
    }));
  };

  const toggleColor = (color) => {
    setPreferences(prev => ({
      ...prev,
      preferredColors: prev.preferredColors.includes(color)
        ? prev.preferredColors.filter(c => c !== color)
        : [...prev.preferredColors, color]
    }));
  };

  const toggleOccasion = (occasion) => {
    setPreferences(prev => ({
      ...prev,
      preferredOccasions: prev.preferredOccasions.includes(occasion)
        ? prev.preferredOccasions.filter(o => o !== occasion)
        : [...prev.preferredOccasions, occasion]
    }));
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'measurements', label: 'Measurements', icon: '📏' },
    { id: 'preferences', label: 'Preferences', icon: '🎨' },
    { id: 'addresses', label: 'Addresses', icon: '📍' },
    { id: 'orders', label: 'Orders', icon: '📦' },
  ];

  const styleOptions = ['casual', 'formal', 'elegant', 'trendy', 'classic', 'bohemian', 'sporty', 'vintage'];
  const colorOptions = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'pink', 'purple', 'orange', 'brown', 'navy', 'beige'];
  const occasionOptions = ['casual', 'formal', 'party', 'wedding', 'office', 'evening', 'cocktail', 'beach'];
  const skinTones = [
    { value: 'fair', label: 'Fair', color: '#FFE0BD' },
    { value: 'light', label: 'Light', color: '#F1C27D' },
    { value: 'medium', label: 'Medium', color: '#C68642' },
    { value: 'olive', label: 'Olive', color: '#8D5524' },
    { value: 'tan', label: 'Tan', color: '#A0522D' },
    { value: 'dark', label: 'Dark', color: '#654321' },
    { value: 'deep', label: 'Deep', color: '#3D2817' },
  ];

  // Show loading screen while auth is being verified
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-primary-600">
              Smart Dress
            </Link>
            <button
              onClick={logout}
              className="text-sm text-gray-600 hover:text-primary-600"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-2">Manage your account settings and preferences</p>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Tabs Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMessage({ type: '', text: '' });
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg mb-2 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Personal Information</h2>
                  <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          First Name
                        </label>
                        <input
                          type="text"
                          value={profileData.firstName}
                          onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Last Name
                        </label>
                        <input
                          type="text"
                          value={profileData.lastName}
                          onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={profileData.email}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              )}

              {/* Measurements Tab */}
              {activeTab === 'measurements' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Body Measurements</h2>
                  <p className="text-gray-600 mb-6">
                    Enter your measurements in centimeters for accurate recommendations.
                  </p>
                  <form onSubmit={handleMeasurementsUpdate} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Bust (cm)
                        </label>
                        <input
                          type="number"
                          value={measurements.bust}
                          onChange={(e) => setMeasurements({...measurements, bust: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          placeholder="85"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Waist (cm)
                        </label>
                        <input
                          type="number"
                          value={measurements.waist}
                          onChange={(e) => setMeasurements({...measurements, waist: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          placeholder="70"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Hip (cm)
                        </label>
                        <input
                          type="number"
                          value={measurements.hip}
                          onChange={(e) => setMeasurements({...measurements, hip: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          placeholder="95"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Height (cm)
                        </label>
                        <input
                          type="number"
                          value={measurements.height}
                          onChange={(e) => setMeasurements({...measurements, height: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          placeholder="165"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Measurements'}
                    </button>
                  </form>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Style Preferences</h2>
                  <form onSubmit={handlePreferencesUpdate} className="space-y-6">
                    {/* Skin Tone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Skin Tone
                      </label>
                      <div className="grid grid-cols-3 md:grid-cols-7 gap-3">
                        {skinTones.map((tone) => (
                          <button
                            key={tone.value}
                            type="button"
                            onClick={() => setPreferences({...preferences, skinTone: tone.value})}
                            className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
                              preferences.skinTone === tone.value
                                ? 'border-pink-500 bg-pink-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div
                              className="w-12 h-12 rounded-full mb-2 border-2 border-gray-300"
                              style={{ backgroundColor: tone.color }}
                            />
                            <span className="text-xs font-medium text-gray-700">{tone.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Styles */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Preferred Styles
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {styleOptions.map((style) => (
                          <button
                            key={style}
                            type="button"
                            onClick={() => toggleStyle(style)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                              preferences.preferredStyles.includes(style)
                                ? 'bg-pink-500 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {style}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Colors */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Preferred Colors
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {colorOptions.map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => toggleColor(color)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                              preferences.preferredColors.includes(color)
                                ? 'bg-pink-500 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {color}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Occasions */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Preferred Occasions
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {occasionOptions.map((occasion) => (
                          <button
                            key={occasion}
                            type="button"
                            onClick={() => toggleOccasion(occasion)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                              preferences.preferredOccasions.includes(occasion)
                                ? 'bg-pink-500 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {occasion}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Budget Range */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Budget Range: ₹{preferences.budgetRange.min} - ₹{preferences.budgetRange.max}
                      </label>
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs text-gray-600">Minimum: ₹{preferences.budgetRange.min}</label>
                          <input
                            type="range"
                            min="500"
                            max="10000"
                            step="100"
                            value={preferences.budgetRange.min}
                            onChange={(e) => setPreferences({
                              ...preferences,
                              budgetRange: { ...preferences.budgetRange, min: parseInt(e.target.value) }
                            })}
                            className="w-full"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-600">Maximum: ₹{preferences.budgetRange.max}</label>
                          <input
                            type="range"
                            min="500"
                            max="10000"
                            step="100"
                            value={preferences.budgetRange.max}
                            onChange={(e) => setPreferences({
                              ...preferences,
                              budgetRange: { ...preferences.budgetRange, max: parseInt(e.target.value) }
                            })}
                            className="w-full"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary disabled:opacity-50"
                    >
                      {loading ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </form>
                </div>
              )}

              {/* Addresses Tab */}
              {activeTab === 'addresses' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Shipping Addresses</h2>
                    <button
                      onClick={() => setShowAddressModal(true)}
                      className="btn-primary"
                    >
                      + Add Address
                    </button>
                  </div>

                  {addresses.length === 0 ? (
                    <p className="text-gray-600 text-center py-8">No addresses added yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {addresses.map((address) => (
                        <div key={address._id} className="border border-gray-200 rounded-lg p-4 flex justify-between items-start">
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
                          <button
                            onClick={() => handleDeleteAddress(address._id)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Address Modal */}
                  {showAddressModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                      <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-xl font-bold mb-4">Add New Address</h3>
                        <form onSubmit={handleAddAddress} className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Label</label>
                            <select
                              value={newAddress.label}
                              onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            >
                              <option value="home">Home</option>
                              <option value="work">Work</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Address Line 1</label>
                            <input
                              type="text"
                              value={newAddress.addressLine1}
                              onChange={(e) => setNewAddress({...newAddress, addressLine1: e.target.value})}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Address Line 2</label>
                            <input
                              type="text"
                              value={newAddress.addressLine2}
                              onChange={(e) => setNewAddress({...newAddress, addressLine2: e.target.value})}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                              <input
                                type="text"
                                value={newAddress.city}
                                onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                              <input
                                type="text"
                                value={newAddress.state}
                                onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                required
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                              <input
                                type="text"
                                value={newAddress.pincode}
                                onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                              <input
                                type="text"
                                value={newAddress.country}
                                onChange={(e) => setNewAddress({...newAddress, country: e.target.value})}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                                required
                              />
                            </div>
                          </div>
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={newAddress.isDefault}
                              onChange={(e) => setNewAddress({...newAddress, isDefault: e.target.checked})}
                              className="h-4 w-4 text-pink-600 rounded"
                            />
                            <label className="ml-2 text-sm text-gray-700">Set as default address</label>
                          </div>
                          <div className="flex gap-4">
                            <button
                              type="submit"
                              disabled={loading}
                              className="flex-1 btn-primary disabled:opacity-50"
                            >
                              {loading ? 'Adding...' : 'Add Address'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowAddressModal(false)}
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Order History</h2>
                  {orders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">No orders yet.</p>
                      <Link to="/recommend" className="btn-primary inline-block">
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {orders.map((order) => (
                        <div key={order._id} className="border border-gray-200 rounded-lg overflow-hidden">
                          {/* Order Header */}
                          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                            <div className="flex flex-wrap justify-between items-center gap-4">
                              <div className="flex flex-wrap gap-6 text-sm">
                                <div>
                                  <p className="text-gray-500">Order Placed</p>
                                  <p className="font-medium text-gray-900">
                                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric'
                                    })}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Total</p>
                                  <p className="font-medium text-gray-900">₹{order.pricing?.total?.toLocaleString()}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Ship To</p>
                                  <p className="font-medium text-gray-900">
                                    {order.shippingAddress?.city}, {order.shippingAddress?.state}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500">ORDER #</p>
                                <p className="font-mono text-sm font-medium text-gray-900">{order.orderNumber}</p>
                              </div>
                            </div>
                          </div>

                          {/* Order Body */}
                          <div className="p-4">
                            {/* Status Banner */}
                            <div className={`mb-4 p-3 rounded-lg flex items-center justify-between ${
                              order.status === 'delivered' ? 'bg-green-50 border border-green-200' :
                              order.status === 'cancelled' ? 'bg-red-50 border border-red-200' :
                              order.status === 'shipped' ? 'bg-blue-50 border border-blue-200' :
                              order.status === 'processing' ? 'bg-yellow-50 border border-yellow-200' :
                              'bg-gray-50 border border-gray-200'
                            }`}>
                              <div className="flex items-center gap-3">
                                <span className={`text-2xl ${
                                  order.status === 'delivered' ? '✅' :
                                  order.status === 'cancelled' ? '❌' :
                                  order.status === 'shipped' ? '🚚' :
                                  order.status === 'processing' ? '⚙️' :
                                  '📦'
                                }`}>
                                  {order.status === 'delivered' ? '✅' :
                                   order.status === 'cancelled' ? '❌' :
                                   order.status === 'shipped' ? '🚚' :
                                   order.status === 'processing' ? '⚙️' : '📦'}
                                </span>
                                <div>
                                  <p className={`font-semibold ${
                                    order.status === 'delivered' ? 'text-green-700' :
                                    order.status === 'cancelled' ? 'text-red-700' :
                                    order.status === 'shipped' ? 'text-blue-700' :
                                    order.status === 'processing' ? 'text-yellow-700' :
                                    'text-gray-700'
                                  }`}>
                                    {order.status === 'delivered' ? 'Delivered' :
                                     order.status === 'cancelled' ? 'Cancelled' :
                                     order.status === 'shipped' ? 'Shipped' :
                                     order.status === 'processing' ? 'Processing' :
                                     order.status === 'confirmed' ? 'Confirmed' :
                                     'Pending'}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {order.status === 'delivered' && order.deliveryDate
                                      ? `Delivered on ${new Date(order.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                                      : order.status === 'cancelled'
                                      ? `Cancelled on ${new Date(order.cancelledAt || order.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                                      : order.status === 'shipped'
                                      ? 'Your order is on the way'
                                      : order.status === 'processing'
                                      ? 'Your order is being prepared'
                                      : 'Awaiting confirmation'}
                                  </p>
                                </div>
                              </div>
                              {order.deliveryDate && order.status !== 'delivered' && order.status !== 'cancelled' && (
                                <div className="text-right">
                                  <p className="text-xs text-gray-500">Expected Delivery</p>
                                  <p className="font-medium text-gray-900">
                                    {new Date(order.deliveryDate).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric'
                                    })}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Order Items */}
                            <div className="space-y-3 mb-4">
                              {order.items?.map((item, idx) => (
                                <div key={idx} className="flex gap-4 p-3 bg-gray-50 rounded-lg">
                                  <img
                                    src={item.image || 'https://via.placeholder.com/80'}
                                    alt={item.name}
                                    className="w-20 h-20 object-cover rounded-md"
                                  />
                                  <div className="flex-1">
                                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                                    <p className="text-sm text-gray-600">Size: {item.size} | Qty: {item.quantity}</p>
                                    <p className="text-sm font-medium text-gray-900">₹{item.price?.toLocaleString()}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm text-gray-500">Subtotal</p>
                                    <p className="font-semibold text-gray-900">₹{item.subtotal?.toLocaleString()}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Order Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                              {/* Shipping Address */}
                              <div>
                                <h5 className="text-sm font-medium text-gray-900 mb-2">📍 Shipping Address</h5>
                                <div className="text-sm text-gray-600">
                                  <p>{order.shippingAddress?.addressLine1}</p>
                                  {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                                  <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pincode}</p>
                                  {order.shippingAddress?.phone && <p>📞 {order.shippingAddress.phone}</p>}
                                </div>
                              </div>

                              {/* Payment Info */}
                              <div>
                                <h5 className="text-sm font-medium text-gray-900 mb-2">💳 Payment</h5>
                                <div className="text-sm text-gray-600">
                                  <p className="capitalize">
                                    {order.payment?.method === 'cod' ? 'Cash on Delivery' :
                                     order.payment?.method === 'card' ? 'Credit/Debit Card' :
                                     order.payment?.method === 'upi' ? 'UPI' :
                                     order.payment?.method === 'netbanking' ? 'Net Banking' :
                                     order.payment?.method || 'N/A'}
                                  </p>
                                  <p className={`inline-flex items-center gap-1 ${
                                    order.payment?.status === 'completed' ? 'text-green-600' :
                                    order.payment?.status === 'failed' ? 'text-red-600' :
                                    order.payment?.status === 'refunded' ? 'text-blue-600' :
                                    'text-yellow-600'
                                  }`}>
                                    <span className="w-2 h-2 rounded-full bg-current"></span>
                                    {order.payment?.status === 'completed' ? 'Paid' :
                                     order.payment?.status === 'failed' ? 'Failed' :
                                     order.payment?.status === 'refunded' ? 'Refunded' :
                                     'Pending'}
                                  </p>
                                  {order.payment?.paidAt && (
                                    <p className="text-xs text-gray-500 mt-1">
                                      Paid on {new Date(order.payment.paidAt).toLocaleDateString('en-IN')}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Order Summary */}
                              <div>
                                <h5 className="text-sm font-medium text-gray-900 mb-2">🧾 Order Summary</h5>
                                <div className="text-sm space-y-1">
                                  <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{order.pricing?.subtotal?.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between text-gray-600">
                                    <span>Shipping</span>
                                    <span>{order.pricing?.shippingCost === 0 ? 'FREE' : `₹${order.pricing?.shippingCost}`}</span>
                                  </div>
                                  <div className="flex justify-between text-gray-600">
                                    <span>Tax</span>
                                    <span>₹{order.pricing?.tax?.toLocaleString()}</span>
                                  </div>
                                  {order.pricing?.discount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                      <span>Discount</span>
                                      <span>-₹{order.pricing?.discount?.toLocaleString()}</span>
                                    </div>
                                  )}
                                  <div className="flex justify-between font-semibold text-gray-900 pt-1 border-t border-gray-200">
                                    <span>Total</span>
                                    <span>₹{order.pricing?.total?.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Status History Timeline (collapsible) */}
                            {order.statusHistory && order.statusHistory.length > 0 && (
                              <details className="mt-4 pt-4 border-t border-gray-200">
                                <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
                                  📋 View Order Timeline ({order.statusHistory.length} updates)
                                </summary>
                                <div className="mt-3 space-y-3 pl-4 border-l-2 border-gray-200">
                                  {order.statusHistory.slice().reverse().map((history, idx) => (
                                    <div key={idx} className="relative pl-4">
                                      <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white border-2 border-primary-500"></div>
                                      <p className="text-sm font-medium text-gray-900 capitalize">{history.status}</p>
                                      <p className="text-xs text-gray-500">
                                        {new Date(history.timestamp).toLocaleString('en-IN', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </p>
                                      {history.note && <p className="text-xs text-gray-600 mt-1">{history.note}</p>}
                                    </div>
                                  ))}
                                </div>
                              </details>
                            )}

                            {/* Cancellation Reason */}
                            {order.status === 'cancelled' && order.cancellationReason && (
                              <div className="mt-4 p-3 bg-red-50 rounded-lg">
                                <p className="text-sm font-medium text-red-700">Cancellation Reason:</p>
                                <p className="text-sm text-red-600">{order.cancellationReason}</p>
                              </div>
                            )}

                            {/* Notes */}
                            {order.notes && (
                              <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                                <p className="text-sm font-medium text-yellow-700">📝 Order Notes:</p>
                                <p className="text-sm text-yellow-600">{order.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
