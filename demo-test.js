// Demo test script for Audio System API
const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testAPI() {
    console.log('🚀 Testing Audio System API...\n');

    try {
        // Test health endpoint
        console.log('1. Testing health endpoint...');
        const health = await axios.get(`${API_BASE}/../health`);
        console.log('✅ Health check:', health.data);

        // Test user registration
        console.log('\n2. Testing user registration...');
        const registerData = {
            email: 'test@example.com',
            phone: '9876543210',
            googleToken: 'mock-google-token'
        };

        try {
            const register = await axios.post(`${API_BASE}/auth/register`, registerData);
            console.log('✅ User registration:', register.data);
        } catch (error) {
            console.log('ℹ️ Registration response:', error.response?.data || error.message);
        }

        // Test OTP verification with demo OTP
        console.log('\n3. Testing OTP verification...');
        const otpData = {
            phone: '9876543210',
            otp: '123456' // Demo OTP
        };

        try {
            const otp = await axios.post(`${API_BASE}/auth/verify-otp`, otpData);
            console.log('✅ OTP verification:', otp.data);
        } catch (error) {
            console.log('ℹ️ OTP response:', error.response?.data || error.message);
        }

        // Test audio categories
        console.log('\n4. Testing audio categories...');
        try {
            const categories = await axios.get(`${API_BASE}/audio/categories`);
            console.log('✅ Audio categories:', categories.data);
        } catch (error) {
            console.log('ℹ️ Categories response:', error.response?.data || error.message);
        }

        // Test pricing calculation
        console.log('\n5. Testing pricing calculation...');
        try {
            const pricing = await axios.post(`${API_BASE}/audio/calculate-price`, {
                durationMinutes: 30
            });
            console.log('✅ Pricing calculation:', pricing.data);
        } catch (error) {
            console.log('ℹ️ Pricing response:', error.response?.data || error.message);
        }

        console.log('\n🎉 API testing completed!');
        console.log('\n📱 Access points:');
        console.log('- Backend API: http://localhost:3001');
        console.log('- Web Dashboard: http://localhost:3000');
        console.log('- Admin Panel: http://localhost:3002');
        console.log('\n💡 Next steps:');
        console.log('1. Open admin panel to create enterprise accounts');
        console.log('2. Use web dashboard for enterprise login');
        console.log('3. Set up mobile app with Expo CLI');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testAPI();