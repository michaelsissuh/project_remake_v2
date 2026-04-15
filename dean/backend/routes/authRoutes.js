
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../models/db.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { loginHostel } from "../controllers/hostelController.js";
import { registerVisitor, loginVisitor } from "../controllers/visitorController.js";
import { isEmailFormatValid, validateEmailDomain } from "../utils/emailValidator.js";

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

    if (!isEmailFormatValid(email)) {
      return res.status(400).json({ message: "Email is not valid or does not exist" });
    }

    const domainIsValid = await validateEmailDomain(email);
    if (!domainIsValid) {
      return res.status(400).json({ message: "Email is not valid or does not exist" });
    }

    const [existing] = await pool.query("SELECT id FROM students WHERE student_id = ? OR email = ?", [studentId, email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "A student with that ID or email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO students (student_id, name, email, password) VALUES (?, ?, ?, ?)",
      [studentId, name, email, hashedPassword]
    );

    const [newUser] = await pool.query("SELECT * FROM students WHERE student_id = ?", [studentId]);
    sendToken(res, newUser[0], "student");
    res.json({ message: "Signup successful", studentId, name, email });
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
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    sendToken(res, student, "student");
    res.json({ message: "Login successful", studentId });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Forgot Password
router.post("/student/forgot-password", async (req, res) => {
  try {
    const { studentId, newPassword } = req.body;
    const [rows] = await pool.query("SELECT * FROM students WHERE student_id = ?", [studentId]);
    if (rows.length === 0) return res.status(404).json({ message: "Student not found" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE students SET password = ? WHERE student_id = ?", [
      hashedPassword,
      studentId,
    ]);

    res.json({ message: "Password updated successfully" });
  } catch (err) {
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
router.post("/visitor/login", loginVisitor);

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
