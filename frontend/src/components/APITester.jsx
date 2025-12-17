import { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function APITester() {
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState({});
  const [newProduct, setNewProduct] = useState({
    name: 'Test Product',
    gender: 'female',
    category: 'maxi',
    price: 999,
    occasions: ['casual', 'party'],
    styleTags: ['elegant', 'modern'],
    colors: ['black', 'red'],
    sizes: ['S', 'M', 'L'],
    measurements: {
      bust: { min: 80, max: 90 },
      waist: { min: 60, max: 70 },
      hip: { min: 85, max: 95 },
      length: 120
    },
    description: 'Test product description',
    images: ['https://picsum.photos/400/600?random=1', 'https://picsum.photos/400/600?random=2'],
    inStock: true,
    featured: false
  });

  const setTestResult = (endpoint, result) => {
    setTestResults(prev => ({ ...prev, [endpoint]: result }));
  };

  const setTestLoading = (endpoint, isLoading) => {
    setLoading(prev => ({ ...prev, [endpoint]: isLoading }));
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const testEndpoint = async (endpoint, method, data = null, requiresAuth = false) => {
    setTestLoading(endpoint, true);
    try {
      const config = {
        method,
        url: `${API_URL}${endpoint}`,
        headers: requiresAuth ? getAuthHeaders() : {},
        ...(data && { data })
      };

      const response = await axios(config);
      setTestResult(endpoint, {
        success: true,
        status: response.status,
        data: response.data,
        message: 'Request successful'
      });
    } catch (error) {
      setTestResult(endpoint, {
        success: false,
        status: error.response?.status || 'Network Error',
        error: error.response?.data || error.message,
        message: error.response?.data?.message || error.message
      });
    } finally {
      setTestLoading(endpoint, false);
    }
  };

  const endpoints = [
    // Authentication
    {
      name: 'Admin Login',
      endpoint: '/admin/login',
      method: 'POST',
      data: { email: 'admin@admin.com', password: 'Admin@123' },
      requiresAuth: false
    },
    // Products - Public
    {
      name: 'Get All Products',
      endpoint: '/products',
      method: 'GET',
      requiresAuth: false
    },
    {
      name: 'Search Products',
      endpoint: '/products?search=dress&category=maxi&gender=female',
      method: 'GET',
      requiresAuth: false
    },
    {
      name: 'Get Product Stats',
      endpoint: '/products/stats/summary',
      method: 'GET',
      requiresAuth: false
    },
    // Products - Admin Only
    {
      name: 'Create Product',
      endpoint: '/products',
      method: 'POST',
      data: newProduct,
      requiresAuth: true
    },
    // Recommendations
    {
      name: 'Get Recommendations',
      endpoint: '/recommendations',
      method: 'POST',
      data: {
        gender: 'female',
        occasion: 'party',
        budget: { min: 500, max: 2000 },
        measurements: { bust: 85, waist: 65, hip: 90, height: 165 },
        preferences: { colors: ['black', 'red'], styles: ['elegant'] }
      },
      requiresAuth: false
    },
    // Health Check
    {
      name: 'Health Check',
      endpoint: '/health',
      method: 'GET',
      requiresAuth: false
    }
  ];

  const testAllEndpoints = async () => {
    for (const test of endpoints) {
      await testEndpoint(test.endpoint, test.method, test.data, test.requiresAuth);
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const ResultBox = ({ test, result, isLoading }) => (
    <div className={`border rounded-lg p-4 ${result?.success ? 'border-green-300 bg-green-50' : result?.success === false ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-medium text-gray-900">{test.name}</h3>
        <div className="flex gap-2 items-center">
          {result?.status && (
            <span className={`px-2 py-1 text-xs rounded ${
              result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {result.status}
            </span>
          )}
          {isLoading && (
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          )}
        </div>
      </div>
      
      <div className="text-sm text-gray-600 mb-2">
        <span className="font-mono bg-gray-100 px-2 py-1 rounded">{test.method}</span>
        {' '}
        <span className="font-mono">{test.endpoint}</span>
        {test.requiresAuth && <span className="ml-2 text-orange-600">🔐 Auth Required</span>}
      </div>
      
      {result && (
        <div className="mt-2">
          <p className={`text-sm mb-2 ${result.success ? 'text-green-700' : 'text-red-700'}`}>
            {result.message}
          </p>
          <details className="text-xs">
            <summary className="cursor-pointer text-gray-600 hover:text-gray-800">
              View Response {result.success && result.data && `(${JSON.stringify(result.data).length} chars)`}
            </summary>
            <pre className="mt-2 p-2 bg-gray-800 text-green-400 rounded overflow-x-auto">
              {JSON.stringify(result.success ? result.data : result.error, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">API Endpoint Tester</h2>
            <p className="text-gray-600">Test all API endpoints for functionality</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={testAllEndpoints}
              disabled={Object.values(loading).some(l => l)}
              className="btn-primary disabled:opacity-50"
            >
              {Object.values(loading).some(l => l) ? 'Testing...' : 'Test All Endpoints'}
            </button>
            <button 
              onClick={() => { setTestResults({}); setLoading({}); }}
              className="btn-secondary"
            >
              Clear Results
            </button>
          </div>
        </div>

        <div className="grid gap-4">
          {endpoints.map((test, index) => (
            <div key={index} className="border rounded-lg">
              <div className="p-4 border-b bg-gray-50">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">{test.name}</h3>
                  <button
                    onClick={() => testEndpoint(test.endpoint, test.method, test.data, test.requiresAuth)}
                    disabled={loading[test.endpoint]}
                    className="btn-primary text-sm px-3 py-1 disabled:opacity-50"
                  >
                    {loading[test.endpoint] ? 'Testing...' : 'Test'}
                  </button>
                </div>
              </div>
              <div className="p-4">
                <ResultBox
                  test={test}
                  result={testResults[test.endpoint]}
                  isLoading={loading[test.endpoint]}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Test Product Data Editor */}
        <div className="mt-8 border-t pt-6">
          <h3 className="text-lg font-medium mb-4">Test Product Data</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <textarea
              value={JSON.stringify(newProduct, null, 2)}
              onChange={(e) => {
                try {
                  setNewProduct(JSON.parse(e.target.value));
                } catch (err) {
                  // Invalid JSON, ignore
                }
              }}
              rows="10"
              className="w-full font-mono text-sm border rounded p-2"
              placeholder="Edit test product data (JSON format)"
            />
          </div>
        </div>

        {/* Summary */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Test Summary</h3>
          <div className="text-sm text-blue-800">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="font-medium">Total Tests</div>
                <div className="text-xl">{endpoints.length}</div>
              </div>
              <div>
                <div className="font-medium">Passed</div>
                <div className="text-xl text-green-600">
                  {Object.values(testResults).filter(r => r?.success).length}
                </div>
              </div>
              <div>
                <div className="font-medium">Failed</div>
                <div className="text-xl text-red-600">
                  {Object.values(testResults).filter(r => r?.success === false).length}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default APITester;