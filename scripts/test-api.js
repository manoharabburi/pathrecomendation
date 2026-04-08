import axios from 'axios';

async function testApi() {
    const API_URL = 'http://localhost:5000/api';

    try {
        console.log('1. Registering...');
        // Use unique email to avoid "User already exists" errors on subsequent runs
        const email = `test_${Date.now()}@example.com`;
        await axios.post(`${API_URL}/register`, {
            email: email,
            password: 'password123'
        });
        console.log(`✅ Registration successful for ${email}`);

        console.log('2. Logging in...');
        const loginRes = await axios.post(`${API_URL}/login`, {
            email: email,
            password: 'password123'
        });
        const token = loginRes.data.token;
        console.log('✅ Login successful, token received');

        console.log('3. Fetching Profile...');
        const profileRes = await axios.get(`${API_URL}/profile`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Profile fetched:', profileRes.data);

        console.log('4. Generating Learning Path...');
        const pathRes = await axios.post(`${API_URL}/learning-path/generate`,
            { goal: 'Developer', level: 'beginner' },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('✅ Learning Path Generated with ' + pathRes.data.modules.length + ' modules');

    } catch (error) {
        if (error.response) {
            console.error('❌ Test Failed:', error.response.status, error.response.data);
        } else {
            console.error('❌ Test Failed:', error.message);
        }
        process.exit(1);
    }
}

testApi();
