const nodemailer = require('nodemailer');

// Create a transporter
// For production, use real SMTP credentials
// For development, we can use Ethereal or just log to console if credentials aren't set
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'test_user',
    pass: process.env.SMTP_PASS || 'test_pass',
  },
});

exports.sendAssignmentEmail = async (userEmail, taskTitle, projectName) => {
  try {
    if (!userEmail) return;

    const mailOptions = {
      from: '"ShebaBoard" <noreply@shebaboard.com>',
      to: userEmail,
      subject: `New Task Assignment: ${taskTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #008751;">ShebaBoard</h2>
          <p>Hello,</p>
          <p>You have been assigned to a new task in <strong>${projectName}</strong>.</p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">${taskTitle}</h3>
            <p>Please log in to ShebaBoard to view details and start working.</p>
          </div>
          <a href="http://localhost:3000" style="background: #008751; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Task</a>
        </div>
      `,
    };

    // In a real app, we would send this. 
    // For this demo without valid SMTP, we might want to just log it to avoid crashes if config is bad.
    if (process.env.SMTP_HOST) {
        const info = await transporter.sendMail(mailOptions);
        console.log("Message sent: %s", info.messageId);
    } else {
        console.log("Simulating Email Send:");
        console.log(`To: ${userEmail}`);
        console.log(`Subject: ${mailOptions.subject}`);
    }
    
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
