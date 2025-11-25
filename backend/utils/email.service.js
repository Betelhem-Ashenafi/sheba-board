const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, text) => {
  // Create a transporter
  // For production, use environment variables for host, port, user, pass
  // For development/demo, we can use Ethereal or a simple console log fallback
  
  let transporter;

  if (process.env.EMAIL_HOST) {
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
  } else {
      // Use Ethereal for testing
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log("Using Ethereal Email for testing.");
  }

  const mailOptions = {
    from: '"ShebaBoard" <no-reply@shebaboard.com>',
    to: to,
    subject: subject,
    text: text,
    html: `<p>${text}</p>` // Simple HTML version
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Message sent: %s", info.messageId);
    
    if (!process.env.EMAIL_HOST) {
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }
    return info;
  } catch (error) {
    console.error("Error sending email: ", error);
    throw error;
  }
};

module.exports = sendEmail;
