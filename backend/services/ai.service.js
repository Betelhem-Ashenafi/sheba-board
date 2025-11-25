const axios = require('axios');

// Configuration for AddisAI (or compatible LLM)
const AI_API_URL = process.env.ADDIS_AI_URL || 'https://api.addisai.com/v1/chat/completions'; // Placeholder
const AI_API_KEY = process.env.ADDIS_AI_KEY;

exports.generateText = async (prompt, model = 'gpt-3.5-turbo') => {
  try {
    // If no API key is configured (or is the default placeholder), return a mock response for demo purposes
    if (!AI_API_KEY || AI_API_KEY === 'your_addis_ai_key_here') {
      console.warn('AddisAI API Key not found or is placeholder. Returning mock response.');
      
      // Return realistic mock responses based on the prompt context
      if (prompt.includes('Translate')) {
        return "ይህ በሸባ ቦርድ ላይ የሚሰራ የሙከራ ትርጉም ነው። (This is a demo translation on ShebaBoard.)";
      } else if (prompt.includes('Summarize')) {
        return "- Review the document\n- Check for errors\n- Submit for approval\n- (Demo Summary)";
      }
      
      return `[Mock AI Response]: Here is a suggestion based on "${prompt}".`;
    }

    const response = await axios.post(
      AI_API_URL,
      {
        model: model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_API_KEY}`,
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Error calling AI Service:', error.message);
    throw new Error('Failed to generate AI response');
  }
};

exports.translateToAmharic = async (text) => {
  const prompt = `Translate the following text to Amharic. Provide only the translation: "${text}"`;
  return await exports.generateText(prompt);
};

exports.summarizeTask = async (taskDescription) => {
  const prompt = `Summarize the following task description into a concise checklist. Respond in the same language as the input text: "${taskDescription}"`;
  return await exports.generateText(prompt);
};
