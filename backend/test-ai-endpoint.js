const axios = require('axios');

const API_URL = 'http://localhost:8083';

async function testAIEndpoint() {
    try {
        // 1. Login to get token
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username: 'sms_test_1732579200000', // Use a user that likely exists from previous tests, or create new
            password: 'password123'
        }).catch(async () => {
            // If login fails, try to register
            const timestamp = Date.now();
            console.log('Login failed, registering new user...');
            try {
                await axios.post(`${API_URL}/auth/register`, {
                    username: `ai_test_${timestamp}`,
                    email: `ai_${timestamp}@test.com`,
                    password: 'password123'
                });
                console.log('Registration successful.');
                return await axios.post(`${API_URL}/auth/login`, {
                    username: `ai_test_${timestamp}`,
                    password: 'password123'
                });
            } catch (regError) {
                console.error('Registration/Login failed:', regError.message);
                if (regError.response) console.error('Reg Data:', regError.response.data);
                throw regError;
            }
        });

        const { jwt } = loginRes.data;
        const headers = { 'Authorization': `Bearer ${jwt}` };
        console.log('Got token.');

        // 2. Test Summarize
        console.log('\nTesting /tasks/ai-assist (summarize)...');
        const summarizeRes = await axios.post(`${API_URL}/tasks/ai-assist`, {
            type: 'summarize',
            context: "This is a long task description that needs to be summarized. It involves checking the database, updating the schema, and verifying the API endpoints."
        }, { headers });
        console.log('Summarize Result:', summarizeRes.data);

        // 3. Test Translate
        console.log('\nTesting /tasks/ai-assist (translate)...');
        const translateRes = await axios.post(`${API_URL}/tasks/ai-assist`, {
            type: 'translate',
            context: "Hello, how are you?"
        }, { headers });
        console.log('Translate Result:', translateRes.data);

    } catch (error) {
        console.error('Test Failed:', error);
        if (error.code) console.error('Error Code:', error.code);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data));
        }
    }
}

testAIEndpoint();
