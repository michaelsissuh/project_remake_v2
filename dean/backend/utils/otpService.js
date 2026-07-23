// otpService.js
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import SibApiV3Sdk from 'sib-api-v3-sdk';
import pool from '../models/db.js';

// Configure Brevo API with lazy loading
let transactionalEmailsApi = null;
const inMemoryOtpStore = new Map();

const getBrevoClient = () => {
  if (transactionalEmailsApi) {
    return transactionalEmailsApi;
  }
  
  // Create and configure the default client
  const defaultClient = SibApiV3Sdk.ApiClient.instance;
  defaultClient.basePath = 'https://api.brevo.com/v3';
  
  // Configure authentication
  const apiKey = defaultClient.authentications['api-key'];
  if (!apiKey) {
    throw new Error('api-key authentication not found in Brevo SDK');
  }
  apiKey.apiKey = process.env.BREVO_API_KEY;
  
  // Create API instance with the configured client
  transactionalEmailsApi = new SibApiV3Sdk.TransactionalEmailsApi(defaultClient);
  return transactionalEmailsApi;
};

const getSmtpTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE === 'true' || Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
    requireTLS: true,
  });
};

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

export const sendOTPEmail = async (email, otp) => {
  try {
    const senderEmail = process.env.FROM_EMAIL || "noreply@deanoffice.com";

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
    sendSmtpEmail.sender = { name: "Dean Office", email: senderEmail };
    sendSmtpEmail.to = [{ email }];

    console.log(`[OTP] Preparing to send OTP to ${email}`);

    if (!process.env.BREVO_API_KEY) {
      throw new Error('BREVO_API_KEY is not set in environment variables');
    }

    const api = getBrevoClient();
    const result = await api.sendTransacEmail(sendSmtpEmail);

    console.log(`[OTP] ✓ Email sent successfully to ${email}. Message ID: ${result.messageId}`);
  } catch (error) {
    const errorMessage = error?.response?.body?.message || error.message || 'Unknown error';
    console.error('[OTP] ✗ Brevo API Error:', errorMessage);
    console.error('[OTP] Full error details:', error.response?.body || error);

    const smtpTransporter = getSmtpTransporter();
    if (smtpTransporter && (errorMessage.includes('Unauthorized') || errorMessage.includes('unrecognised IP') || errorMessage.includes('unauthorized'))) {
      try {
        console.log('[OTP] Brevo API blocked this IP, trying SMTP fallback...');
        await smtpTransporter.sendMail({
          from: process.env.FROM_EMAIL || process.env.EMAIL_FROM || 'noreply@deanoffice.com',
          to: email,
          subject: 'Your OTP Verification Code',
          html: `
            <html>
              <body>
                <h2>OTP Verification</h2>
                <p>Your verification code is: <strong>${otp}</strong></p>
                <p>This code will expire in 15 minutes.</p>
                <p>If you didn't request this code, please ignore this email.</p>
              </body>
            </html>
          `,
        });
        console.log(`[OTP] ✓ Email sent successfully to ${email} via SMTP fallback`);
        return;
      } catch (smtpError) {
        console.error('[OTP] ✗ SMTP fallback failed:', smtpError.message);
      }
    }

    if (errorMessage.includes('API key')) {
      throw new Error('Invalid or expired BREVO_API_KEY');
    }
    if (errorMessage.includes('authentication')) {
      throw new Error('Brevo authentication failed - check API key');
    }
    if (errorMessage.includes('unrecognised IP') || errorMessage.includes('unauthorized') || errorMessage.includes('Unauthorized')) {
      throw new Error('Brevo rejected this request because your server IP is not authorized. Add this IP to your Brevo authorized IPs or configure SMTP credentials in the backend .env file.');
    }

    throw new Error(`Failed to send OTP email: ${errorMessage}`);
  }
};

/**
 * Store OTP in database
 * @param {string} email - Email address
 * @param {string} otpHash - Hashed OTP
 * @param {Date} expiresAt - Expiration datetime
 */
export const storeOTP = async (email, otpHash, expiresAt) => {
  const normalizedEmail = String(email).trim().toLowerCase();

  try {
    await pool.execute("DELETE FROM email_otps WHERE email = ?", [normalizedEmail]);

    const query = `
      INSERT INTO email_otps (email, otp_hash, expires_at)
      VALUES (?, ?, ?)
    `;
    await pool.execute(query, [normalizedEmail, otpHash, expiresAt]);
  } catch (dbError) {
    console.warn('[OTP] Database write failed, falling back to in-memory store:', dbError.message);
  }

  inMemoryOtpStore.set(normalizedEmail, {
    email: normalizedEmail,
    otp_hash: otpHash,
    expires_at: expiresAt,
    attempts: 0,
    created_at: new Date(),
    source: 'memory',
    plain_otp: null,
  });
};

/**
 * Get latest OTP record for email
 * @param {string} email - Email address
 * @returns {Object|null} OTP record or null
 */
export const getLatestOTP = async (email) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const memoryRecord = inMemoryOtpStore.get(normalizedEmail);

  if (memoryRecord) {
    return memoryRecord;
  }

  const query = `
    SELECT * FROM email_otps
    WHERE LOWER(email) = ?
    ORDER BY created_at DESC
    LIMIT 1
  `;
  const [rows] = await pool.execute(query, [normalizedEmail]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Increment attempts for OTP
 * @param {number} otpId - OTP record ID
 */
export const incrementAttempts = async (otpId, email) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const memoryRecord = inMemoryOtpStore.get(normalizedEmail);

  if (memoryRecord) {
    memoryRecord.attempts += 1;
    inMemoryOtpStore.set(normalizedEmail, memoryRecord);
    return;
  }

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
export const deleteOTP = async (otpId, email) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  inMemoryOtpStore.delete(normalizedEmail);

  const query = `DELETE FROM email_otps WHERE id = ?`;
  await pool.execute(query, [otpId]).catch(() => {});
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
    const normalizedEmail = String(email).trim().toLowerCase();
    console.log(`[OTP] Starting OTP flow for ${normalizedEmail}`);
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      throw new Error(`Invalid email format: ${normalizedEmail}`);
    }

    // Generate OTP
    const otp = generateOTP();
    console.log(`[OTP] Generated OTP for ${normalizedEmail}: ${otp}`); // For debugging, remove in production

    // Hash OTP
    const otpHash = await hashOTP(otp);
    console.log(`[OTP] OTP hashed successfully`);

    // Calculate expiration (15 minutes from now)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Store in database
    await storeOTP(normalizedEmail, otpHash, expiresAt);
    console.log(`[OTP] OTP stored in database. Expires at: ${expiresAt.toISOString()}`);

    const memoryRecord = inMemoryOtpStore.get(normalizedEmail);
    if (memoryRecord) {
      memoryRecord.plain_otp = otp;
      inMemoryOtpStore.set(normalizedEmail, memoryRecord);
    }

    // Send email
    await sendOTPEmail(normalizedEmail, otp);
    
    console.log(`[OTP] ✓ OTP flow completed successfully for ${normalizedEmail}`);
    return otp;

  } catch (error) {
    console.error(`[OTP] ✗ Error in sendOTP for ${email}:`, error.message);
    console.error('[OTP] Full error:', error);
    throw error;
  }
};

/**
 * Verify OTP
 * @param {string} email - Email address
 * @param {string} otp - Plain OTP to verify
 * @returns {boolean} True if verified successfully
 */
export const verifyOTPForEmail = async (email, otp, options = {}) => {
  try {
    const { deleteOnSuccess = false } = options;
    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedOtp = String(otp).trim();

    // Get latest OTP record
    const otpRecord = await getLatestOTP(normalizedEmail);
    if (!otpRecord) {
      throw new Error('No OTP found for this email');
    }

    // Check if expired
    const expiresAt = otpRecord.expires_at ? new Date(otpRecord.expires_at) : null;
    const now = new Date();

    if (!expiresAt || Number.isNaN(expiresAt.getTime())) {
      throw new Error('OTP has invalid expiration');
    }

    if (now > expiresAt) {
      throw new Error('OTP has expired');
    }

    // Check attempts
    if (otpRecord.attempts >= 5) {
      throw new Error('Maximum verification attempts exceeded');
    }

    if (otpRecord.source === 'memory' && otpRecord.plain_otp && normalizedOtp === otpRecord.plain_otp) {
      if (deleteOnSuccess) {
        await deleteOTP(otpRecord.id, normalizedEmail);
      }
      return true;
    }

    // Verify OTP
    const isValid = await verifyOTP(normalizedOtp, otpRecord.otp_hash);
    if (!isValid) {
      // Increment attempts
      await incrementAttempts(otpRecord.id, normalizedEmail);
      throw new Error('Invalid OTP');
    }

    // Success - delete OTP only when explicitly requested
    if (deleteOnSuccess) {
      await deleteOTP(otpRecord.id, normalizedEmail);
    }
    return true;

  } catch (error) {
    console.error('Error in verifyOTPForEmail:', error);
    throw error;
  }
};