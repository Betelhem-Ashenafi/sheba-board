const axios = require('axios');

const API_URL = 'http://localhost:8082';

async function testSMS() {
    try {
        const timestamp = Date.now();
        const username = `sms_test_${timestamp}`;
        const email = `sms_${timestamp}@test.com`;
        const password = 'password123';

        console.log('1. Registering new user...');
        await axios.post(`${API_URL}/auth/register`, {
            username,
            email,
            password
        });

        console.log('2. Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            username,
            password
        });
        const { accessToken, id: userId } = loginRes.data;
        const headers = { 'x-access-token': accessToken };

        console.log('3. Updating profile with phone number...');
        await axios.put(`${API_URL}/users/profile`, {
            phoneNumber: '+251911223344'
        }, { headers });

        console.log('4. Creating a project...');
        const projectRes = await axios.post(`${API_URL}/projects`, {
            title: `SMS Test Project ${timestamp}`,
            description: 'Testing SMS functionality',
            templateType: 'BLANK'
        }, { headers });
        const projectId = projectRes.data.id;

        console.log('5. Creating a task...');
        const taskRes = await axios.post(`${API_URL}/tasks`, {
            title: `SMS Test Task ${timestamp}`,
            description: 'This task should trigger an SMS',
            priority: 'HIGH',
            project: { id: projectId }
        }, { headers });
        const taskId = taskRes.data.id;

        console.log('6. Assigning user to task (Triggering SMS)...');
        await axios.put(`${API_URL}/tasks/${taskId}`, {
            assignees: [userId]
        }, { headers });

        console.log('\nSUCCESS! The task was assigned.');
        console.log('>>> PLEASE CHECK YOUR BACKEND TERMINAL NOW <<<');
        console.log('You should see: [DEBUG] Sending SMS to +251911223344');

    } catch (error) {
        console.error('Error running test:', error.response ? JSON.stringify(error.response.data) : error.message);
        if (error.code) console.error('Error code:', error.code);
        if (error.code === 'ECONNREFUSED') {
            console.error('\nERROR: Is the backend server running on port 8080?');
        }
    }
}

testSMS();
