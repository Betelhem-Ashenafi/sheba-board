const axios = require('axios');

// Configuration for n8n Webhooks
// You can define specific webhook URLs for different events in your .env file
const N8N_WEBHOOK_BASE = process.env.N8N_WEBHOOK_URL; 

exports.triggerWebhook = async (eventName, payload) => {
  try {
    if (!N8N_WEBHOOK_BASE) {
      console.warn('N8N_WEBHOOK_URL not configured. Skipping webhook trigger.');
      return;
    }

    // Construct the specific webhook URL. 
    // Strategy: We can append the event name to the base URL or use a map.
    // For simplicity, we'll assume the base URL is the entry point and we send the event name in the body.
    
    const response = await axios.post(N8N_WEBHOOK_BASE, {
      event: eventName,
      timestamp: new Date().toISOString(),
      data: payload
    });

    console.log(`n8n Webhook triggered for ${eventName}:`, response.status);
    return response.data;
  } catch (error) {
    console.error(`Error triggering n8n webhook for ${eventName}:`, error.message);
    // We don't throw here to prevent blocking the main application flow
  }
};

exports.notifyTaskCreated = async (task) => {
  return exports.triggerWebhook('task_created', task);
};

exports.notifyTaskCompleted = async (task) => {
  return exports.triggerWebhook('task_completed', task);
};

exports.sendSMSNotification = async (phoneNumber, message) => {
    return exports.triggerWebhook('send_sms', { phoneNumber, message });
};
