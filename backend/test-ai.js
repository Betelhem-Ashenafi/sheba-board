const dotenv = require('dotenv');
dotenv.config();
const aiService = require('./services/ai.service');

async function testAI() {
    console.log('Testing AI Service...');
    console.log('API URL:', process.env.ADDIS_AI_URL);
    console.log('API Key:', process.env.ADDIS_AI_KEY ? 'Found (starts with ' + process.env.ADDIS_AI_KEY.substring(0, 5) + '...)' : 'Not Found');

    try {
        console.log('\n1. Testing Summarize...');
        const summary = await aiService.summarizeTask("This is a long task description that needs to be summarized. It involves checking the database, updating the schema, and verifying the API endpoints.");
        console.log('Summary Result:', summary);
    } catch (error) {
        console.error('Summarize Failed:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data));
        }
    }

    try {
        console.log('\n2. Testing Translate...');
        const translation = await aiService.translateToAmharic("Hello, how are you?");
        console.log('Translation Result:', translation);
    } catch (error) {
        console.error('Translate Failed:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data));
        }
    }
}

testAI();
