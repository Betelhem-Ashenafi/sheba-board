const sendSMS = (to, message) => {
  // In a real application, you would use a provider like Twilio here.
  // const client = require('twilio')(accountSid, authToken);
  // client.messages.create({ body: message, from: '+1234567890', to: to });

  console.log(`[SMS SERVICE] Sending SMS to ${to}: ${message}`);
  return Promise.resolve(true);
};

module.exports = {
  sendSMS,
};
