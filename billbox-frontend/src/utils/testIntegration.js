import api from '../services/api';

// Test integration between frontend and backend
export const testIntegration = async () => {
  try {
    console.log('🧪 Testing Frontend-Backend Integration...');
    
    // Test 1: Check if backend is reachable
    console.log('1. Testing backend connectivity...');
    const healthResponse = await fetch('http://localhost:5000/health');
    if (healthResponse.ok) {
      console.log('✅ Backend is reachable');
    } else {
      console.log('❌ Backend is not responding');
    }
    
    // Test 2: Test authentication endpoint
    console.log('2. Testing authentication endpoint...');
    try {
      const authResponse = await api.post('/auth/login', {
        email: 'demo@billbox.com',
        password: 'demo123'
      });
      
      if (authResponse.data.success) {
        console.log('✅ Authentication endpoint working');
        console.log('✅ Login successful with demo credentials');
        return {
          success: true,
          message: 'Integration test passed! Backend is working correctly.',
          token: authResponse.data.token
        };
      }
    } catch (error) {
      console.log('❌ Authentication failed:', error.response?.data?.error || error.message);
      return {
        success: false,
        message: 'Authentication test failed. Check backend connection.',
        error: error.response?.data?.error || error.message
      };
    }
    
  } catch (error) {
    console.error('❌ Integration test failed:', error);
    return {
      success: false,
      message: 'Integration test failed. Backend might not be running.',
      error: error.message
    };
  }
};

// Test API configuration
export const testAPIConfig = () => {
  console.log('🔧 API Configuration:');
  console.log('Base URL:', process.env.REACT_APP_API_URL || 'http://localhost:5000/api');
  console.log('Environment:', process.env.NODE_ENV);
  
  return {
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
    environment: process.env.NODE_ENV
  };
};

export default testIntegration;
