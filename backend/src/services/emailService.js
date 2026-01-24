const nodemailer = require('nodemailer');
const config = require('../config/env');
const logger = require('../config/logger');

const transport = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  },
});
/* 
// For production, use a real SMTP service or SendGrid
const transport = nodemailer.createTransport(config.email.smtp);
*/

const sendEmail = async (to, subject, text) => {
  // Use custom sender name with Gmail address
  const from = `"Habit Battle Arena" <${process.env.EMAIL_USERNAME}>`;
  const msg = { from, to, subject, text };
  try {
      // If no SMTP credentials configured, mock the email to console
      if (!process.env.EMAIL_USERNAME) {
          logger.info(`[Mock Email] To: ${to}, Subject: ${subject}, Body: ${text}`);
          return;
      }
      // Send real email via SMTP
      await transport.sendMail(msg);
      logger.info(`Email sent successfully to ${to}`);
  } catch (error) {
      logger.error(`Email send failed: ${error.message}`);
      throw error; // Throw error so controller can handle it
  }
};

const sendResetPasswordEmail = async (to, token, origin) => {
  const resetUrl = `${origin}/reset-password/${token}`;
  const text = `Dear user,
To reset your password, click on this link: ${resetUrl}
If you did not request any password resets, then ignore this email.`;
  await sendEmail(to, 'Reset Password', text);
};

module.exports = {
  transport,
  sendEmail,
  sendResetPasswordEmail,
};
