// Test login functionality
export const testLogin = async () => {
  try {
    console.log('🧪 Testing Login...');
    
    // Test 1: Check if backend is reachable
    console.log('1. Testing backend connectivity...');
    const healthResponse = await fetch('http://localhost:5000/health');
    console.log('Health response:', healthResponse.status);
    
    if (healthResponse.ok) {
      const healthData = await healthResponse.json();
      console.log('Health data:', healthData);
    }
    
    // Test 2: Test login endpoint directly
               console.log('2. Testing login endpoint...');
           const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
             method: 'POST',
             headers: {
               'Content-Type': 'application/json',
             },
             body: JSON.stringify({
               email: 'test@example.com',
               password: 'test123'
             })
           });
    
    console.log('Login response status:', loginResponse.status);
    
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('Login successful:', loginData);
      return { success: true, data: loginData };
    } else {
      const errorData = await loginResponse.json();
      console.log('Login failed:', errorData);
      return { success: false, error: errorData };
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    return { success: false, error: error.message };
  }
};

export default testLogin;
