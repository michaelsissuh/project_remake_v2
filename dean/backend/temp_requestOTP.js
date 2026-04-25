/**
 * Request OTP for email verification
 * POST /auth/request-otp
 */
export const requestOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: " Email is required\ });
 }

 // Trim and validate email
 const trimmedEmail = email.trim();
 if (!trimmedEmail) {
 return res.status(400).json({ message: \Email is required\ });
 }

 // Basic email validation
 const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
 if (!emailRegex.test(trimmedEmail)) {
 return res.status(400).json({ message: \Invalid email format\ });
 }

 // Rate limiting: 1 request per minute per email
 const now = Date.now();
 const lastRequest = otpRequests.get(trimmedEmail);
 if (lastRequest && (now - lastRequest) < 60000) { // 60 seconds
 return res.status(429).json({ message: \Please wait before requesting another OTP\ });
 }

 // Send OTP
 await sendOTP(trimmedEmail);

 // Update rate limit timestamp
 otpRequests.set(trimmedEmail, now);

 res.json({ message: \OTP sent successfully\ });

 } catch (error) {
 console.error(\Error in requestOTP:\, error);
 res.status(500).json({ message: \Failed to send OTP\ });
 }
};
