// Simple test to verify frontend can connect to backend
import axios from 'axios';

async function testConnection() {
  try {
    console.log('Testing connection to backend...');
    
    // Test health endpoint
    const healthResponse = await axios.get('http://localhost:5000/health');
    console.log('✅ Health check successful:', healthResponse.data);
    
    // Test login endpoint
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      username: 'admin',
      password: 'password123'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:3000'
      }
    });
    
    console.log('✅ Login successful:', {
      success: loginResponse.data.success,
      username: loginResponse.data.data.user.username,
      tokenLength: loginResponse.data.data.token.length
    });
    
    console.log('\n🎉 All tests passed! The backend is working correctly.');
    console.log('\nTo login to the frontend:');
    console.log('1. Open http://localhost:3000 in your browser');
    console.log('2. Use credentials: admin / password123');
    
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testConnection();