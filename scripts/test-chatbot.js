import axios from 'axios';

async function testChatbot() {
    const API_URL = 'http://localhost:5000/api';

    try {
        const email = `test_${Date.now()}@example.com`;
        await axios.post(`${API_URL}/register`, {
            email: email,
            password: 'password123'
        });
        
        const loginRes = await axios.post(`${API_URL}/login`, {
            email: email,
            password: 'password123'
        });
        const token = loginRes.data.token;
        
        console.log('Testing Chatbot Endpoint...');
        const res = await axios.post(`${API_URL}/chatbot`, {
            message: "hi"
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Chatbot Response:', res.data);
    } catch (error) {
        if (error.response) {
            console.error('❌ Error response:', error.response.status, error.response.data);
        } else {
            console.error('❌ Error:', error.message);
        }
    }
}

testChatbot();
