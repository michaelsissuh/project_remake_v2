
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../models/db.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { loginHostel } from "../controllers/hostelController.js";
import { registerVisitor, loginVisitor } from "../controllers/visitorController.js";
import { isEmailFormatValid, validateEmailDomain } from "../utils/emailValidator.js";
import { requestOTP, verifyOTP } from "../controllers/authController.js";
import { verifyOTPForEmail, sendOTP, getLatestOTP, deleteOTP } from "../utils/otpService.js";
import {
  clearStudentLoginLockout,
  getStudentLockoutStatus,
  recordStudentLoginFailure,
} from "../utils/studentAuthLockout.js";
import {
  clearVisitorLoginLockout,
  getVisitorLockoutStatus,
  recordVisitorLoginFailure,
} from "../utils/visitorAuthLockout.js";
import { validatePasswordResetPayload } from "../utils/passwordReset.js";

const router = express.Router();

// Helper: send token
const sendToken = (res, user, role) => {
  const token = jwt.sign({ id: user.id, role }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
  });
};

// ---------- STUDENT AUTH ----------

// Signup
router.post("/student/signup", async (req, res) => {
  try {
    const { name, email, studentId, password } = req.body;

    if (!name || !email || !studentId || !password) {
      return res.status(400).json({ message: "Name, email, student id and password are required" });
    }

    // Trim and validate email
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    if (!isEmailFormatValid(trimmedEmail)) {
      return res.status(400).json({ message: "Email is not valid or does not exist" });
    }

    // Removed domain validation - OTP verification will confirm email validity
    // const domainIsValid = await validateEmailDomain(email);
    // if (!domainIsValid) {
    //   return res.status(400).json({ message: "Email is not valid or does not exist" });
    // }

    const [existing] = await pool.query("SELECT id FROM students WHERE student_id = ? OR email = ?", [studentId, trimmedEmail]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "A student with that ID or email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO students (student_id, name, email, password) VALUES (?, ?, ?, ?)",
      [studentId, name, trimmedEmail, hashedPassword]
    );

    const [newUser] = await pool.query("SELECT * FROM students WHERE student_id = ?", [studentId]);
    sendToken(res, newUser[0], "student");
    res.json({ message: "Signup successful", studentId, name, email: trimmedEmail });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Login
router.post("/student/login", async (req, res) => {
  try {
    const { studentId, password } = req.body;
    const [rows] = await pool.query("SELECT * FROM students WHERE student_id = ?", [studentId]);
    if (rows.length === 0) return res.status(400).json({ message: "Invalid credentials" });

    const student = rows[0];
    const lockoutStatus = getStudentLockoutStatus(studentId);
    if (lockoutStatus.locked) {
      return res.status(403).json({
        message: "This account is temporarily locked after several failed login attempts. Use the recovery flow to reset your password.",
        requiresRecovery: true,
        studentId,
      });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      const nextStatus = recordStudentLoginFailure(studentId);
      if (nextStatus.locked) {
        return res.status(403).json({
          message: "Account locked after 5 failed attempts. Enter the email linked to this account to receive an OTP and reset your password.",
          requiresRecovery: true,
          studentId,
        });
      }

      const remainingAttempts = Math.max(0, 5 - nextStatus.attempts);
      return res.status(400).json({
        message: "Invalid credentials",
        remainingAttempts,
        warning: remainingAttempts <= 2 && remainingAttempts > 0 ? `Only ${remainingAttempts} attempt${remainingAttempts === 1 ? "" : "s"} left before your account is locked.` : null,
      });
    }

    clearStudentLoginLockout(studentId);
    sendToken(res, student, "student");
    res.json({ message: "Login successful", studentId });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Forgot Password - Request OTP
router.post("/student/forgot-password", async (req, res) => {
  try {
    const { email, studentId } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const trimmedEmail = email.trim();

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    let query = "SELECT id, student_id FROM students WHERE email = ?";
    let params = [trimmedEmail];

    if (studentId) {
      query += " AND student_id = ?";
      params.push(studentId);
    }

    const [rows] = await pool.query(query, params);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No student found with this email for the provided student ID" });
    }

    // Send OTP to the email
    await sendOTP(trimmedEmail);

    res.json({ message: "OTP sent to your email" });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ 
      message: err.message || "Server error",
      debug: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// Reset Password with OTP
router.post("/student/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword, studentId } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }

    const validation = validatePasswordResetPayload({ newPassword, confirmPassword });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.error });
    }

    let query = "SELECT id, student_id FROM students WHERE email = ?";
    let params = [email.trim()];

    if (studentId) {
      query += " AND student_id = ?";
      params.push(studentId);
    }

    const [rows] = await pool.query(query, params);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No student found with this email for the provided student ID" });
    }

    // Verify OTP without consuming it yet; the reset will clear it after success
    const otpRecord = await getLatestOTP(email.trim());
    const isVerified = await verifyOTPForEmail(email.trim(), otp, { deleteOnSuccess: false });
    if (!isVerified) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE students SET password = ? WHERE email = ?", [
      hashedPassword,
      email.trim(),
    ]);

    if (otpRecord?.id) {
      await deleteOTP(otpRecord.id, email.trim());
    }

    clearStudentLoginLockout(studentId || rows[0].student_id);

    const [updatedRows] = await pool.query("SELECT * FROM students WHERE email = ?", [email.trim()]);
    const student = updatedRows[0];
    sendToken(res, student, "student");

    res.json({ message: "Password reset successfully", studentId: student.student_id });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ---------- VISITOR PASSWORD RESET ----------
router.post("/visitor/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const [rows] = await pool.query("SELECT id FROM visitors WHERE LOWER(email) = ?", [normalizedEmail]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No visitor found with this email" });
    }

    await sendOTP(normalizedEmail);
    res.json({ message: "OTP sent to your email" });
  } catch (err) {
    console.error('Visitor forgot password error:', err);
    res.status(500).json({ 
      message: err.message || "Server error",
      debug: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

router.post("/visitor/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }

    const validation = validatePasswordResetPayload({ newPassword, confirmPassword });
    if (!validation.valid) {
      return res.status(400).json({ message: validation.error });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const [rows] = await pool.query("SELECT id FROM visitors WHERE LOWER(email) = ?", [normalizedEmail]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No visitor found with this email" });
    }

    const otpRecord = await getLatestOTP(normalizedEmail);
    const isVerified = await verifyOTPForEmail(normalizedEmail, otp, { deleteOnSuccess: false });
    if (!isVerified) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE visitors SET password = ? WHERE LOWER(email) = ?", [hashedPassword, normalizedEmail]);
    if (otpRecord?.id) {
      await deleteOTP(otpRecord.id, normalizedEmail);
    }
    clearVisitorLoginLockout(normalizedEmail);

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error('Visitor reset password error:', err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ---------- ADMIN AUTH ----------

router.post("/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await pool.query("SELECT * FROM admin WHERE username = ?", [username]);
    if (rows.length === 0) return res.status(400).json({ message: "Invalid credentials" });

    const admin = rows[0];
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    sendToken(res, admin, "admin");
    res.json({ message: "Admin login successful", username });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ---------- HOSTEL AUTH ----------

router.post("/hostel/login", loginHostel);

// ---------- VISITOR AUTH ----------
router.post("/visitor/signup", registerVisitor);
router.post("/visitor/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const lockoutStatus = getVisitorLockoutStatus(trimmedEmail);
    if (lockoutStatus.locked) {
      return res.status(403).json({
        message: "This account is temporarily locked after several failed login attempts. Enter your the email associated with this account to receive an OTP and unlock it.",
        requiresRecovery: true,
        email: trimmedEmail,
      });
    }

    const [rows] = await pool.query("SELECT * FROM visitors WHERE email = ?", [trimmedEmail]);
    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const visitor = rows[0];
    const isMatch = await bcrypt.compare(password, visitor.password);
    if (!isMatch) {
      const nextStatus = recordVisitorLoginFailure(trimmedEmail);
      if (nextStatus.locked) {
        return res.status(403).json({
          message: "Account locked after 5 failed attempts. Enter the email linked to this account to receive an OTP and reset your password.",
          requiresRecovery: true,
          email: trimmedEmail,
        });
      }

      const remainingAttempts = Math.max(0, 5 - nextStatus.attempts);
      return res.status(400).json({
        message: "Invalid credentials",
        remainingAttempts,
        warning: remainingAttempts <= 2 && remainingAttempts > 0 ? `Only ${remainingAttempts} attempt${remainingAttempts === 1 ? "" : "s"} left before your account is locked.` : null,
      });
    }

    clearVisitorLoginLockout(trimmedEmail);
    const token = jwt.sign({ id: visitor.id, role: "visitor" }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({ message: "Login successful", visitor: { id: visitor.id, name: visitor.name, email: visitor.email } });
  } catch (err) {
    console.error("Visitor login error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ---------- OTP AUTH ----------
router.post("/request-otp", requestOTP);
router.post("/verify-otp", verifyOTP);

// Current authenticated user
router.get("/me", authMiddleware(), async (req, res) => {
  try {
    const { role, id } = req.user;
    let currentUser = { role, id };

    if (role === "admin") {
      const [rows] = await pool.query("SELECT username FROM admin WHERE id = ?", [id]);
      if (rows.length > 0) currentUser.username = rows[0].username;
    } else if (role === "student") {
      const [rows] = await pool.query("SELECT student_id FROM students WHERE id = ?", [id]);
      if (rows.length > 0) currentUser.studentId = rows[0].student_id;
    } else if (role === "hostel") {
      const [rows] = await pool.query("SELECT hostel_name FROM hostels WHERE id = ?", [id]);
      if (rows.length > 0) currentUser.hostelName = rows[0].hostel_name;
    } else if (role === "visitor") {
      const [rows] = await pool.query("SELECT name, email FROM visitors WHERE id = ?", [id]);
      if (rows.length > 0) {
        currentUser.name = rows[0].name;
        currentUser.email = rows[0].email;
      }
    }

    res.json(currentUser);
  } catch (err) {
    console.error("auth/me error:", err);
    res.status(500).json({ message: "Unable to get current user", error: err.message });
  }
});

// Logout
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

export default router;
