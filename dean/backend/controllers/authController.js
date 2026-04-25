// authController.js
import { sendOTP, verifyOTPForEmail } from "../utils/otpService.js";

// In-memory rate limiting (for production, use Redis or similar)
const otpRequests = new Map();

/**
 * Request OTP for email verification
 * POST /auth/request-otp
 */
export const requestOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Trim and validate email
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Rate limiting: 1 request per minute per email
    const now = Date.now();
    const lastRequest = otpRequests.get(trimmedEmail);
    if (lastRequest && (now - lastRequest) < 60000) { // 60 seconds
      return res.status(429).json({ message: "Please wait before requesting another OTP" });
    }

    // Send OTP
    await sendOTP(trimmedEmail);

    // Update rate limit timestamp
    otpRequests.set(trimmedEmail, now);

    res.json({ message: "OTP sent successfully" });

  } catch (error) {
    console.error('Error in requestOTP:', error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

/**
 * Verify OTP
 * POST /auth/verify-otp
 */
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    // Verify OTP
    const isVerified = await verifyOTPForEmail(email, otp);

    if (isVerified) {
      res.json({ message: "OTP verified successfully" });
    } else {
      res.status(400).json({ message: "OTP verification failed" });
    }

  } catch (error) {
    console.error('Error in verifyOTP:', error);

    // Handle specific error messages
    if (error.message.includes('expired')) {
      return res.status(400).json({ message: "OTP has expired" });
    }
    if (error.message.includes('attempts')) {
      return res.status(400).json({ message: "Maximum verification attempts exceeded" });
    }
    if (error.message.includes('Invalid OTP')) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    if (error.message.includes('No OTP found')) {
      return res.status(400).json({ message: "No OTP found for this email" });
    }

    res.status(500).json({ message: "OTP verification failed" });
  }
};
