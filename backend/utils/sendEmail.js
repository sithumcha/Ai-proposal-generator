const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    // Generate a test SMTP service account from ethereal.email if no real credentials are provided
    // Ethereal is a fake SMTP service perfect for testing
    let transporter;

    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      // Create a test account dynamically for development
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
      console.log('Using Ethereal Fake SMTP Server for development emails.');
    }

    const message = {
      from: `${process.env.FROM_NAME || 'ProposeAI'} <${process.env.FROM_EMAIL || 'noreply@proposeai.com'}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    };

    const info = await transporter.sendMail(message);

    if (!process.env.SMTP_HOST) {
      console.log(`Email sent: ${info.messageId}`);
      console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    return info;
  } catch (error) {
    console.error('Email could not be sent:', error);
  }
};

module.exports = sendEmail;
