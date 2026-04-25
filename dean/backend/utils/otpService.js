// otpService.js
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import SibApiV3Sdk from 'sib-api-v3-sdk';
import pool from '../models/db.js';

// Configure Brevo API
const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;

const transactionalEmailsApi = new SibApiV3Sdk.TransactionalEmailsApi();

/**
 * Generate a secure 6-digit OTP
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Hash OTP using bcrypt
 * @param {string} otp - Plain OTP
 * @returns {string} Hashed OTP
 */
export const hashOTP = async (otp) => {
  const saltRounds = 10;
  return await bcrypt.hash(otp, saltRounds);
};

/**
 * Verify OTP against hash
 * @param {string} otp - Plain OTP
 * @param {string} hash - Hashed OTP
 * @returns {boolean} True if matches
 */
export const verifyOTP = async (otp, hash) => {
  return await bcrypt.compare(otp, hash);
};

/**
 * Send OTP via Brevo email
 * @param {string} email - Recipient email
 * @param {string} otp - Plain OTP to send
 */
export const sendOTPEmail = async (email, otp) => {
  const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();

  sendSmtpEmail.subject = "Your OTP Verification Code";
  sendSmtpEmail.htmlContent = `
    <html>
      <body>
        <h2>OTP Verification</h2>
        <p>Your verification code is: <strong>${otp}</strong></p>
        <p>This code will expire in 5 minutes.</p>
        <p>If you didn't request this code, please ignore this email.</p>
      </body>
    </html>
  `;
  sendSmtpEmail.sender = { name: "Dean Office", email: process.env.FROM_EMAIL || "noreply@deanoffice.com" };
  sendSmtpEmail.to = [{ email: email }];

  try {
    await transactionalEmailsApi.sendTransacEmail(sendSmtpEmail);
    console.log(`OTP email sent to ${email}`);
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
};

/**
 * Store OTP in database
 * @param {string} email - Email address
 * @param {string} otpHash - Hashed OTP
 * @param {Date} expiresAt - Expiration datetime
 */
export const storeOTP = async (email, otpHash, expiresAt) => {
  const query = `
    INSERT INTO email_otps (email, otp_hash, expires_at)
    VALUES (?, ?, ?)
  `;
  await pool.execute(query, [email, otpHash, expiresAt]);
};

/**
 * Get latest OTP record for email
 * @param {string} email - Email address
 * @returns {Object|null} OTP record or null
 */
export const getLatestOTP = async (email) => {
  const query = `
    SELECT * FROM email_otps
    WHERE email = ?
    ORDER BY created_at DESC
    LIMIT 1
  `;
  const [rows] = await pool.execute(query, [email]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Increment attempts for OTP
 * @param {number} otpId - OTP record ID
 */
export const incrementAttempts = async (otpId) => {
  const query = `
    UPDATE email_otps
    SET attempts = attempts + 1
    WHERE id = ?
  `;
  await pool.execute(query, [otpId]);
};

/**
 * Delete OTP record
 * @param {number} otpId - OTP record ID
 */
export const deleteOTP = async (otpId) => {
  const query = `DELETE FROM email_otps WHERE id = ?`;
  await pool.execute(query, [otpId]);
};

/**
 * Clean up expired OTPs (bonus feature)
 */
export const cleanupExpiredOTPs = async () => {
  const query = `DELETE FROM email_otps WHERE expires_at < NOW()`;
  const [result] = await pool.execute(query);
  console.log(`Cleaned up ${result.affectedRows} expired OTPs`);
};

/**
 * Main function to send OTP
 * @param {string} email - Email address
 */
export const sendOTP = async (email) => {
  try {
    // Generate OTP
    const otp = generateOTP();
    console.log(`Generated OTP for ${email}: ${otp}`); // For debugging, remove in production

    // Hash OTP
    const otpHash = await hashOTP(otp);

    // Calculate expiration (5 minutes from now)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Store in database
    await storeOTP(email, otpHash, expiresAt);

    // Send email
    await sendOTPEmail(email, otp);

  } catch (error) {
    console.error('Error in sendOTP:', error);
    throw error;
  }
};

/**
 * Verify OTP
 * @param {string} email - Email address
 * @param {string} otp - Plain OTP to verify
 * @returns {boolean} True if verified successfully
 */
export const verifyOTPForEmail = async (email, otp) => {
  try {
    // Get latest OTP record
    const otpRecord = await getLatestOTP(email);
    if (!otpRecord) {
      throw new Error('No OTP found for this email');
    }

    // Check if expired
    if (new Date() > new Date(otpRecord.expires_at)) {
      throw new Error('OTP has expired');
    }

    // Check attempts
    if (otpRecord.attempts >= 5) {
      throw new Error('Maximum verification attempts exceeded');
    }

    // Verify OTP
    const isValid = await verifyOTP(otp, otpRecord.otp_hash);
    if (!isValid) {
      // Increment attempts
      await incrementAttempts(otpRecord.id);
      throw new Error('Invalid OTP');
    }

    // Success - delete OTP
    await deleteOTP(otpRecord.id);
    return true;

  } catch (error) {
    console.error('Error in verifyOTPForEmail:', error);
    throw error;
  }
};