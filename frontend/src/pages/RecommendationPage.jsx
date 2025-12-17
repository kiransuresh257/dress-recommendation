import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/400x600?text=No+Image';

const getProductImage = (images) => {
  if (Array.isArray(images)) {
    const valid = images.find((img) => typeof img === 'string' && img.trim().length > 0);
    if (valid) return valid;
  }
  return PLACEHOLDER_IMAGE;
};

function RecommendationPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [sortBy, setSortBy] = useState('score');
  const [filterMinPrice, setFilterMinPrice] = useState(0);
  const [filterMaxPrice, setFilterMaxPrice] = useState(5000);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [minPrice, setMinPrice] = useState(1000);
  const [loadingPriceRange, setLoadingPriceRange] = useState(true);
  const [useProfile, setUseProfile] = useState(false);
  const [addingToCart, setAddingToCart] = useState({});
  const [cartMessage, setCartMessage] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [addSuccess, setAddSuccess] = useState({});
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedQuantities, setSelectedQuantities] = useState({});
  
  const [formData, setFormData] = useState({
    gender: '',
    occasion: '',
    budget: 3000,
    measurements: {
      bust: '',
      waist: '',
      hip: '',
      height: ''
    },
    styles: [],
    colors: [],
    skinTone: ''
  });
  
  const occasions = [
    { value: 'casual', label: 'Casual', emoji: '👕', desc: 'Everyday wear' },
    { value: 'party', label: 'Party', emoji: '🎉', desc: 'Fun celebrations' },
    { value: 'formal', label: 'Formal', emoji: '👔', desc: 'Business events' },
    { value: 'festive', label: 'Festive', emoji: '✨', desc: 'Cultural celebrations' },
    { value: 'wedding', label: 'Wedding', emoji: '💒', desc: 'Wedding ceremonies' },
    { value: 'cocktail', label: 'Cocktail', emoji: '🍸', desc: 'Evening parties' },
    { value: 'office', label: 'Office', emoji: '💼', desc: 'Work wear' },
    { value: 'date-night', label: 'Date Night', emoji: '🌹', desc: 'Romantic outings' }
  ];
  
  const styles = [
    'elegant', 'casual', 'bohemian', 'modern', 'vintage', 'chic',
    'romantic', 'edgy', 'minimalist', 'retro', 'professional',
    'traditional', 'ethnic', 'feminine', 'flowy'
  ];
  
  const colors = [
    'red', 'blue', 'green', 'black', 'white', 'pink', 'purple',
    'yellow', 'orange', 'navy', 'grey', 'beige', 'gold', 'silver',
    'champagne', 'maroon', 'teal', 'coral'
  ];
  
  const skinTones = [
    { value: 'fair', label: 'Fair', desc: 'Very light complexion', color: '#FFE4C4' },
    { value: 'light', label: 'Light', desc: 'Light complexion', color: '#F5D5B8' },
    { value: 'medium', label: 'Medium', desc: 'Medium complexion', color: '#D4A373' },
    { value: 'olive', label: 'Olive', desc: 'Olive undertones', color: '#C8A882' },
    { value: 'tan', label: 'Tan', desc: 'Tan complexion', color: '#A67C52' },
    { value: 'dark', label: 'Dark', desc: 'Dark complexion', color: '#8B5A3C' },
    { value: 'deep', label: 'Deep', desc: 'Very deep complexion', color: '#5C4033' }
  ];
  
  // Fetch price range and load user profile on component mount
  useEffect(() => {
    const fetchPriceRange = async () => {
      try {
        setLoadingPriceRange(true);
        const response = await axios.get(`${API_URL}/products/price-range`);
        if (response.data.success) {
          const { minPrice: min, maxPrice: max } = response.data.data;
          setMinPrice(min);
          setMaxPrice(max);
          // Set default budget to middle of range or user's preference
          const defaultBudget = user?.profile?.budgetRange?.max || Math.round((min + max) / 2);
          setFormData(prev => ({ ...prev, budget: defaultBudget }));
        }
      } catch (err) {
        console.error('Failed to fetch price range:', err);
        // Keep default values if fetch fails
      } finally {
        setLoadingPriceRange(false);
      }
    };
    fetchPriceRange();

    // Auto-fill from user profile if available
    if (isAuthenticated && user?.profile) {
      const profile = user.profile;
      if (profile.measurements && Object.values(profile.measurements).some(v => v)) {
        setUseProfile(true);
        setFormData(prev => ({
          ...prev,
          gender: user.gender || prev.gender,
          measurements: {
            bust: profile.measurements.bust || prev.measurements.bust,
            waist: profile.measurements.waist || prev.measurements.waist,
            hip: profile.measurements.hip || prev.measurements.hip,
            height: profile.measurements.height || prev.measurements.height,
          },
          skinTone: profile.skinTone || prev.skinTone,
          styles: profile.preferredStyles || prev.styles,
          colors: profile.preferredColors || prev.colors,
        }));
      }
    }
  }, [isAuthenticated, user]);
  
  const handleOccasionSelect = (occasion) => {
    setFormData({ ...formData, occasion });
    setStep(3);
  };
  
  const handleBudgetChange = (e) => {
    const val = parseInt(e.target.value);
    const clamped = Math.max(minPrice, Math.min(maxPrice, isNaN(val) ? minPrice : val));
    setFormData({ ...formData, budget: clamped });
  };
  
  const handleMeasurementChange = (field, value) => {
    setFormData({
      ...formData,
      measurements: { ...formData.measurements, [field]: value }
    });
    // Clear field-specific error on change
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };
  
  const toggleSelection = (array, value) => {
    if (array.includes(value)) {
      return array.filter(item => item !== value);
    }
    return [...array, value];
  };
  
  const handleStyleToggle = (style) => {
    setFormData({
      ...formData,
      styles: toggleSelection(formData.styles, style)
    });
  };
  
  const handleColorToggle = (color) => {
    setFormData({
      ...formData,
      colors: toggleSelection(formData.colors, color)
    });
  };
  
  const validateBeforeSubmit = () => {
    const errors = {};
    // Required
    if (!formData.gender) errors.gender = 'Please select a gender.';
    if (!formData.occasion) errors.occasion = 'Please select an occasion.';

    // Budget
    const budget = Number(formData.budget);
    if (isNaN(budget) || budget < 0) {
      errors.budget = 'Budget must be a positive number.';
    } else if (budget < minPrice || budget > maxPrice) {
      errors.budget = `Budget must be between ₹${minPrice} and ₹${maxPrice}.`;
    }

    // Measurements (optional but validated if provided)
    const { bust, waist, hip, height } = formData.measurements || {};
    const toNum = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
    const nbust = toNum(bust);
    const nwaist = toNum(waist);
    const nhip = toNum(hip);
    const nheight = toNum(height);
    if (nbust !== null && (isNaN(nbust) || nbust < 60 || nbust > 150)) {
      errors.bust = 'Bust must be between 60 and 150 cm.';
    }
    if (nwaist !== null && (isNaN(nwaist) || nwaist < 50 || nwaist > 130)) {
      errors.waist = 'Waist must be between 50 and 130 cm.';
    }
    if (nhip !== null && (isNaN(nhip) || nhip < 70 || nhip > 160)) {
      errors.hip = 'Hip must be between 70 and 160 cm.';
    }
    if (nheight !== null && (isNaN(nheight) || nheight < 100 || nheight > 220)) {
      errors.height = 'Height must be between 100 and 220 cm.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    if (!validateBeforeSubmit()) {
      setLoading(false);
      setError('Please fix the highlighted fields and try again.');
      return;
    }
    
    try {
      // Prepare request data
      const requestData = {
        gender: formData.gender,
        occasion: formData.occasion,
        budget: formData.budget
      };
      
      // Add measurements if provided
      const measurements = {};
      if (formData.measurements.bust) measurements.bust = parseFloat(formData.measurements.bust);
      if (formData.measurements.waist) measurements.waist = parseFloat(formData.measurements.waist);
      if (formData.measurements.hip) measurements.hip = parseFloat(formData.measurements.hip);
      if (formData.measurements.height) measurements.height = parseFloat(formData.measurements.height);
      
      if (Object.keys(measurements).length > 0) {
        requestData.measurements = measurements;
      }
      
      // Add styles and colors if selected
      if (formData.styles.length > 0) requestData.styles = formData.styles;
      if (formData.colors.length > 0) requestData.colors = formData.colors;
      
      // Add skin tone if selected
      if (formData.skinTone) requestData.skinTone = formData.skinTone;
      
      const response = await axios.post(`${API_URL}/recommend`, requestData);
      setResults(response.data);
      setStep(7);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleReset = () => {
    setStep(1);
    setResults(null);
    setError(null);
    setFormData({
      gender: '',
      occasion: '',
      budget: 3000,
      measurements: { bust: '', waist: '', hip: '', height: '' },
      styles: [],
      colors: [],
      skinTone: ''
    });
  };

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }

    const size = selectedSizes[productId];
    const quantity = selectedQuantities[productId] || 1;

    if (!size) {
      alert('Please select a size');
      return;
    }

    setAddingToCart(prev => ({ ...prev, [productId]: true }));
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        '/api/cart/add',
        { productId, quantity, size },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setAddSuccess(prev => ({ ...prev, [productId]: true }));
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setAddSuccess(prev => ({ ...prev, [productId]: false }));
      }, 3000);

      // Trigger cart update event for HomePage
      window.dispatchEvent(new Event('cartUpdated'));
      
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart: ' + (error.response?.data?.message || error.message));
    } finally {
      setAddingToCart(prev => ({ ...prev, [productId]: false }));
    }
  };
  
  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Progress Bar */}
        {step < 7 && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              {['Gender', 'Occasion', 'Budget', 'Measurements', 'Skin Tone', 'Preferences'].map((label, idx) => (
                <div key={idx} className={`flex-1 text-center ${step > idx + 1 ? 'text-primary-600' : step === idx + 1 ? 'text-primary-500 font-semibold' : 'text-gray-400'}`}>
                  <div className="text-xs md:text-sm">{label}</div>
                </div>
              ))}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          </div>
        )}
        
        {/* Step 1: Gender Selection */}
        {step === 1 && (
          <div className="card">
            <h2 className="text-3xl font-bold mb-2">Who are you shopping for?</h2>
            <p className="text-gray-600 mb-8">Select your gender to personalize recommendations</p>
            
            <div className="max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button
                  onClick={() => {
                    setFormData({ ...formData, gender: 'female' });
                    setStep(2);
                  }}
                  className={`p-8 rounded-lg border-2 transition-all hover:border-primary-400 hover:shadow-lg ${
                    formData.gender === 'female' 
                      ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-300' 
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="text-6xl mb-4">👗</div>
                  <div className="text-xl font-semibold text-gray-800 mb-2">Women</div>
                  <div className="text-sm text-gray-500">Dresses, Gowns & More</div>
                </button>

                <button
                  onClick={() => {
                    setFormData({ ...formData, gender: 'male' });
                    setStep(2);
                  }}
                  className={`p-8 rounded-lg border-2 transition-all hover:border-primary-400 hover:shadow-lg ${
                    formData.gender === 'male' 
                      ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-300' 
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="text-6xl mb-4">👔</div>
                  <div className="text-xl font-semibold text-gray-800 mb-2">Men</div>
                  <div className="text-sm text-gray-500">Shirts, Suits & More</div>
                </button>

                <button
                  onClick={() => {
                    setFormData({ ...formData, gender: 'unisex' });
                    setStep(2);
                  }}
                  className={`p-8 rounded-lg border-2 transition-all hover:border-primary-400 hover:shadow-lg ${
                    formData.gender === 'unisex' 
                      ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-300' 
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="text-6xl mb-4">👕</div>
                  <div className="text-xl font-semibold text-gray-800 mb-2">Unisex</div>
                  <div className="text-sm text-gray-500">For Everyone</div>
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Step 2: Occasion Selection */}
        {step === 2 && (
          <div className="card">
            <h2 className="text-3xl font-bold mb-2">What's the occasion?</h2>
            <p className="text-gray-600 mb-8">Select the event you're shopping for</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {occasions.map((occ) => (
                <button
                  key={occ.value}
                  onClick={() => handleOccasionSelect(occ.value)}
                  className={`p-6 rounded-lg border-2 transition-all hover:border-primary-400 hover:shadow-md ${
                    formData.occasion === occ.value 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="text-4xl mb-2">{occ.emoji}</div>
                  <div className="font-semibold text-gray-800">{occ.label}</div>
                  <div className="text-xs text-gray-500 mt-1">{occ.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Step 3: Budget */}
        {step === 3 && (
          <div className="card">
            <h2 className="text-3xl font-bold mb-2">What's your budget?</h2>
            <p className="text-gray-600 mb-8">Set your maximum spending limit</p>
            
            <div className="max-w-2xl mx-auto">
              {loadingPriceRange ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                  <p className="text-gray-600 mt-4">Loading price range...</p>
                </div>
              ) : (
                <div className="mb-8">
                  <div className="text-center mb-4">
                    <span className="text-5xl font-bold text-primary-600">₹{formData.budget.toLocaleString()}</span>
                  </div>
                  
                  <input
                    type="range"
                    min={minPrice}
                    max={maxPrice}
                    step="100"
                    value={formData.budget}
                    onChange={handleBudgetChange}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                  />
                  
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>₹{minPrice.toLocaleString()}</span>
                    <span>₹{maxPrice.toLocaleString()}</span>
                  </div>
                </div>
              )}
              
              <div className="flex gap-4">
                <button onClick={prevStep} className="btn-secondary flex-1">
                  Back
                </button>
                <button onClick={nextStep} className="btn-primary flex-1">
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Step 4: Measurements */}
        {step === 4 && (
          <div className="card">
            <h2 className="text-3xl font-bold mb-2">Your measurements</h2>
            <p className="text-gray-600 mb-8">
              Enter your measurements for a perfect fit (optional)
              {formData.gender === 'male' && ' - Chest, Waist & Hip measurements'}
              {formData.gender === 'female' && ' - Bust, Waist & Hip measurements'}
            </p>
            
            <div className="max-w-2xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bust (cm)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 86"
                    value={formData.measurements.bust}
                    onChange={(e) => handleMeasurementChange('bust', e.target.value)}
                    min="60" max="150" step="1"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${formErrors.bust ? 'border-red-400' : 'border-gray-300'}`}
                  />
                  {formErrors.bust && <p className="mt-1 text-xs text-red-600">{formErrors.bust}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Waist (cm)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 68"
                    value={formData.measurements.waist}
                    onChange={(e) => handleMeasurementChange('waist', e.target.value)}
                    min="50" max="130" step="1"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${formErrors.waist ? 'border-red-400' : 'border-gray-300'}`}
                  />
                  {formErrors.waist && <p className="mt-1 text-xs text-red-600">{formErrors.waist}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hip (cm)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 92"
                    value={formData.measurements.hip}
                    onChange={(e) => handleMeasurementChange('hip', e.target.value)}
                    min="70" max="160" step="1"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${formErrors.hip ? 'border-red-400' : 'border-gray-300'}`}
                  />
                  {formErrors.hip && <p className="mt-1 text-xs text-red-600">{formErrors.hip}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g., 165"
                    value={formData.measurements.height}
                    onChange={(e) => handleMeasurementChange('height', e.target.value)}
                    min="100" max="220" step="1"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${formErrors.height ? 'border-red-400' : 'border-gray-300'}`}
                  />
                  {formErrors.height && <p className="mt-1 text-xs text-red-600">{formErrors.height}</p>}
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
                <p className="text-sm text-blue-800">
                  💡 <strong>Tip:</strong> Providing measurements helps us find the perfect fit. 
                  Skip this step if you prefer to see all available options.
                </p>
              </div>
              
              <div className="flex gap-4">
                <button onClick={prevStep} className="btn-secondary flex-1">
                  Back
                </button>
                <button onClick={nextStep} className="btn-primary flex-1">
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Step 5: Skin Tone */}
        {step === 5 && (
          <div className="card">
            <h2 className="text-3xl font-bold mb-2">Your skin tone</h2>
            <p className="text-gray-600 mb-8">Select your skin tone to get color recommendations (optional)</p>
            
            <div className="max-w-3xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                {skinTones.map((tone) => (
                  <button
                    key={tone.value}
                    onClick={() => setFormData({ ...formData, skinTone: tone.value })}
                    className={`p-6 rounded-lg border-2 transition-all hover:border-primary-400 hover:shadow-md ${
                      formData.skinTone === tone.value 
                        ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-300' 
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div 
                        className="w-10 h-10 rounded-full border-2 border-gray-300 shadow-sm flex-shrink-0"
                        style={{ backgroundColor: tone.color }}
                      ></div>
                      <div className="text-left">
                        <div className="font-semibold text-gray-800">{tone.label}</div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 text-left">{tone.desc}</div>
                  </button>
                ))}
                
                <button
                  onClick={() => setFormData({ ...formData, skinTone: '' })}
                  className={`p-6 rounded-lg border-2 transition-all hover:border-primary-400 hover:shadow-md ${
                    formData.skinTone === '' 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="font-semibold text-gray-800 mb-1">Skip</div>
                  <div className="text-xs text-gray-500">No preference</div>
                </button>
              </div>
              
              {formData.skinTone && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
                  <p className="text-sm text-blue-800">
                    ✨ <strong>Great choice!</strong> We'll recommend colors that complement your {formData.skinTone} skin tone.
                  </p>
                </div>
              )}
              
              <div className="flex gap-4">
                <button onClick={prevStep} className="btn-secondary flex-1">
                  Back
                </button>
                <button onClick={nextStep} className="btn-primary flex-1">
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Step 6: Style & Color Preferences */}
        {step === 6 && (
          <div className="card">
            <h2 className="text-3xl font-bold mb-2">Your preferences</h2>
            <p className="text-gray-600 mb-8">Select your favorite styles and colors (optional)</p>
            
            <div className="max-w-3xl mx-auto">
              {/* Styles */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Styles</h3>
                <div className="flex flex-wrap gap-2">
                  {styles.map((style) => (
                    <button
                      key={style}
                      onClick={() => handleStyleToggle(style)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        formData.styles.includes(style)
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Selected: {formData.styles.length > 0 ? formData.styles.join(', ') : 'None'}
                </p>
              </div>
              
              {/* Colors */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Colors</h3>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => handleColorToggle(color)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all capitalize ${
                        formData.colors.includes(color)
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Selected: {formData.colors.length > 0 ? formData.colors.join(', ') : 'None'}
                </p>
              </div>
              
              {(error || Object.keys(formErrors).length > 0) && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-red-800">{error || 'Please review the form for errors.'}</p>
                  {formErrors.gender && <p className="text-xs text-red-700 mt-1">• {formErrors.gender}</p>}
                  {formErrors.occasion && <p className="text-xs text-red-700">• {formErrors.occasion}</p>}
                  {formErrors.budget && <p className="text-xs text-red-700">• {formErrors.budget}</p>}
                </div>
              )}
              
              <div className="flex gap-4">
                <button onClick={prevStep} className="btn-secondary flex-1" disabled={loading}>
                  Back
                </button>
                <button onClick={handleSubmit} className="btn-primary flex-1" disabled={loading}>
                  {loading ? 'Finding matches...' : 'Get Recommendations'}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Step 7: Results */}
        {step === 7 && results && (
          <div>
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Your Perfect Matches</h2>
                  <p className="text-gray-600">
                    Found {results.metadata.returnedProducts} dresses matching your preferences
                  </p>
                </div>
                <button onClick={handleReset} className="btn-secondary">
                  Start New Search
                </button>
              </div>
              
              {/* Filters & Sort */}
              <div className="flex flex-wrap gap-4 mb-6 pb-4 border-b">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="score">Highest Score</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                </div>
                
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range: ₹{filterMinPrice} - ₹{filterMaxPrice}
                  </label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="range"
                      min="0"
                      max="5000"
                      step="100"
                      value={filterMinPrice}
                      onChange={(e) => setFilterMinPrice(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                    <input
                      type="range"
                      min="0"
                      max="5000"
                      step="100"
                      value={filterMaxPrice}
                      onChange={(e) => setFilterMaxPrice(parseInt(e.target.value))}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>
                </div>
              </div>
              
              {/* Metadata */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">{results.metadata.totalProducts}</div>
                  <div className="text-xs text-gray-600">Total Products</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">{results.metadata.candidatesAfterFiltering}</div>
                  <div className="text-xs text-gray-600">After Filtering</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">{results.metadata.qualifiedProducts}</div>
                  <div className="text-xs text-gray-600">Qualified</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600">{results.metadata.returnedProducts}</div>
                  <div className="text-xs text-gray-600">Returned</div>
                </div>
              </div>
            </div>
            
            {/* Results Grid */}
            {results.data.length === 0 ? (
              <div className="card text-center py-12">
                <div className="text-6xl mb-4">😢</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No matches found</h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your preferences or increasing your budget
                </p>
                <button onClick={handleReset} className="btn-primary">
                  Try Again
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.data
                  .filter(item => item.product.price >= filterMinPrice && item.product.price <= filterMaxPrice)
                  .sort((a, b) => {
                    if (sortBy === 'score') return b.score - a.score;
                    if (sortBy === 'price-low') return a.product.price - b.product.price;
                    if (sortBy === 'price-high') return b.product.price - a.product.price;
                    return 0;
                  })
                  .map((item, idx) => (
                  <div key={idx} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                    {/* Product Image */}
                    <div className="relative h-64 bg-gray-100">
                      <img 
                        src={getProductImage(item.product.images)} 
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = PLACEHOLDER_IMAGE;
                        }}
                      />
                      <div className="absolute top-3 right-3 bg-white rounded-full px-3 py-1 shadow-lg">
                        <span className="text-lg font-bold text-primary-600">{item.score}</span>
                        <span className="text-xs text-gray-600">/100</span>
                      </div>
                    </div>
                    
                    {/* Product Details */}
                    <div className="p-5">
                      <h3 className="font-bold text-lg text-gray-800 mb-2">{item.product.name}</h3>
                      
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl font-bold text-primary-600">₹{item.product.price}</span>
                        <span className="text-sm text-gray-500 capitalize">{item.product.category}</span>
                      </div>
                      
                      {/* Colors & Sizes */}
                      <div className="mb-3">
                        <div className="flex flex-wrap gap-1 mb-2">
                          {item.product.colors.slice(0, 3).map((color, i) => (
                            <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                              {color}
                            </span>
                          ))}
                          {item.product.colors.length > 3 && (
                            <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                              +{item.product.colors.length - 3}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">
                          Sizes: {item.product.sizes.join(', ')}
                        </div>
                      </div>
                      
                      {/* Explanation */}
                      <p className="text-sm text-gray-600 mb-4">{item.explanation}</p>
                      
                      {/* Add to Cart Section */}
                      {isAuthenticated && item.product.sizes && item.product.sizes.length > 0 ? (
                        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                          <div className="flex gap-2 mb-3">
                            {/* Size Selector */}
                            <div className="flex-1">
                              <label className="block text-xs font-medium text-gray-600 mb-1">Size</label>
                              <select
                                value={selectedSizes[item.product._id] || ''}
                                onChange={(e) => setSelectedSizes(prev => ({ ...prev, [item.product._id]: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              >
                                <option value="">Select Size</option>
                                {item.product.sizes.map((size) => (
                                  <option key={size} value={size}>{size}</option>
                                ))}
                              </select>
                            </div>
                            
                            {/* Quantity Selector */}
                            <div className="w-20">
                              <label className="block text-xs font-medium text-gray-600 mb-1">Qty</label>
                              <select
                                value={selectedQuantities[item.product._id] || 1}
                                onChange={(e) => setSelectedQuantities(prev => ({ ...prev, [item.product._id]: parseInt(e.target.value) }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              >
                                {[1, 2, 3, 4, 5].map((qty) => (
                                  <option key={qty} value={qty}>{qty}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          
                          {/* Add to Cart Button */}
                          <button
                            onClick={() => handleAddToCart(item.product._id)}
                            disabled={addingToCart[item.product._id] || !selectedSizes[item.product._id]}
                            className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                              addSuccess[item.product._id]
                                ? 'bg-green-500 text-white'
                                : selectedSizes[item.product._id]
                                ? 'bg-primary-600 text-white hover:bg-primary-700'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            } disabled:opacity-50`}
                          >
                            {addingToCart[item.product._id] ? (
                              <>
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                                </svg>
                                Adding...
                              </>
                            ) : addSuccess[item.product._id] ? (
                              <>
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
                                </svg>
                                Added to Cart!
                              </>
                            ) : (
                              <>
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                                </svg>
                                Add to Cart
                              </>
                            )}
                          </button>
                          
                          {/* View in Cart Link */}
                          {addSuccess[item.product._id] && (
                            <Link 
                              to="/cart" 
                              className="block mt-2 text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                            >
                              View Cart →
                            </Link>
                          )}
                        </div>
                      ) : !isAuthenticated ? (
                        <div className="mb-4 p-3 bg-gray-50 rounded-lg text-center">
                          <p className="text-sm text-gray-600 mb-2">Login to add items to cart</p>
                          <Link 
                            to="/login" 
                            className="inline-block px-4 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors"
                          >
                            Login to Shop
                          </Link>
                        </div>
                      ) : null}
                      
                      {/* Score Breakdown */}
                      <div className="border-t pt-3">
                        <div className="text-xs font-semibold text-gray-700 mb-2">Match Breakdown:</div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Fit:</span>
                            <span className="font-medium">{item.breakdown.measurement.score}/100</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Style:</span>
                            <span className="font-medium">{item.breakdown.style.score}/100</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Color:</span>
                            <span className="font-medium">{item.breakdown.color.score}/100</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Occasion:</span>
                            <span className="font-medium">{item.breakdown.occasion.score}/100</span>
                          </div>
                          {item.breakdown.skinTone && (
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-600">Skin Tone:</span>
                              <span className="font-medium">{item.breakdown.skinTone.score}/100</span>
                            </div>
                          )}
                          {item.bonusScore > 0 && (
                            <div className="flex justify-between text-xs text-primary-600">
                              <span className="font-medium">Bonus:</span>
                              <span className="font-bold">+{item.bonusScore}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default RecommendationPage;
