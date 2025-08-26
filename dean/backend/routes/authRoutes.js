
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../models/db.js";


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
    const { studentId, password } = req.body;
    const [rows] = await pool.query("SELECT * FROM students WHERE student_id = ?", [studentId]);
    if (rows.length > 0) return res.status(400).json({ message: "Student already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO students (student_id, password) VALUES (?, ?)", [
      studentId,
      hashedPassword,
    ]);

    const [newUser] = await pool.query("SELECT * FROM students WHERE student_id = ?", [studentId]);
    sendToken(res, newUser[0], "student");
    res.json({ message: "Signup successful", studentId });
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

// Logout
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});

export default router;
