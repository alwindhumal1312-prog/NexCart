const nodemailer = require('nodemailer');

/**
 * Send an email via Nodemailer
 * @param {Object} options - { to, subject, html }
 */
const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT == 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'NexCart <noreply@nexcart.com>',
    to: options.to,
    subject: options.subject,
    html: options.html,
  };

  await transporter.sendMail(mailOptions);
};

/**
 * Build a professional password reset email
 */
const buildPasswordResetEmail = (name, resetUrl) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; background: #0a0a0a; color: #fff; border-radius: 12px; overflow: hidden;">
    <div style="background: linear-gradient(135deg, #FFD60A, #ff8c00); padding: 24px; text-align: center;">
      <h1 style="margin: 0; font-size: 28px; color: #000;">NexCart</h1>
      <p style="margin: 4px 0 0; color: #000; opacity: 0.8;">Password Reset Request</p>
    </div>
    <div style="padding: 32px;">
      <h2 style="color: #FFD60A; margin-top: 0;">Hello, ${name}!</h2>
      <p style="color: #ccc; line-height: 1.6;">We received a request to reset your NexCart account password. Click the button below to set a new password. This link is valid for <strong style="color: #FFD60A;">15 minutes</strong>.</p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetUrl}" style="background: #FFD60A; color: #000; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">Reset My Password</a>
      </div>
      <p style="color: #777; font-size: 13px;">If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
      <hr style="border: 1px solid #222; margin: 24px 0;" />
      <p style="color: #555; font-size: 12px; text-align: center;">© 2024 NexCart. All rights reserved.</p>
    </div>
  </div>
`;

module.exports = { sendEmail, buildPasswordResetEmail };
