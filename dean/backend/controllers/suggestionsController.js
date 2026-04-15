import pool from "../models/db.js";
import { addNotification } from "./notificationService.js";

// Student: Submit suggestion
export const submitSuggestion = async (req, res) => {
  try {
    const studentId = req.user.id;
    const { title, message } = req.body;

    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({ message: "Title and message are required." });
    }

    const [result] = await pool.query(
      "INSERT INTO suggestions (student_id, title, message) VALUES (?, ?, ?)",
      [studentId, title.trim(), message.trim()]
    );

    const [rows] = await pool.query("SELECT * FROM suggestions WHERE id = ?", [result.insertId]);

    try {
      addNotification({
        type: "suggestion",
        message: `New suggestion submitted by student ${studentId}`,
        link: `/admin/manage-suggestions`,
      });
    } catch (e) {
      console.warn("Could not add notification:", e);
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("❌ submitSuggestion error:", err);
    res.status(500).json({ message: "Error submitting suggestion", error: err.message });
  }
};

// Student: Get my suggestions
export const getMySuggestions = async (req, res) => {
  try {
    const studentId = req.user.id;
    const [rows] = await pool.query(
      "SELECT * FROM suggestions WHERE student_id = ? ORDER BY created_at DESC",
      [studentId]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching suggestions", error: err.message });
  }
};

// Admin: Get all suggestions
export const getAllSuggestions = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, st.student_id AS studentIdentifier
       FROM suggestions s
       LEFT JOIN students st ON s.student_id = st.id
       ORDER BY s.created_at DESC`
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching suggestions", error: err.message });
  }
};
