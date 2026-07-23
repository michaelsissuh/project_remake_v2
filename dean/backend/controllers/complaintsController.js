import pool from "../models/db.js";
import { addNotification } from "./notificationService.js";

// Student: Submit complaint
export const submitComplaint = async (req, res) => {
  try {
    const studentId = req.user.id; // from JWT
    const { complaintText } = req.body; // frontend sends camelCase

    const [result] = await pool.query(
      "INSERT INTO complaints (student_id, complaint_text, status) VALUES (?, ?, 'Pending')",
      [studentId, complaintText]
    );

    const [rows] = await pool.query("SELECT * FROM complaints WHERE id = ?", [result.insertId]);

    // Add notification for admin
    try {
      addNotification({
        type: "complaint",
        message: `New complaint submitted by student ${studentId}`,
        link: `/admin/manage-complaints`,
      });
    } catch (e) {
      console.warn("Could not add notification:", e);
    }

    res.json(rows[0]); // returns complaint_text, status, etc.
  } catch (err) {
    console.error("❌ submitComplaint error:", err);
    res.status(500).json({ message: "Error submitting complaint", error: err.message });
  }
};

// Student: Get my complaints
export const getMyComplaints = async (req, res) => {
  try {
    const studentId = req.user.id;
    const [rows] = await pool.query(
      "SELECT * FROM complaints WHERE student_id = ? ORDER BY created_at DESC",
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching complaints", error: err.message });
  }
};

// Admin: Get all complaints
export const getAllComplaints = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `SELECT c.*, s.student_id AS studentIdentifier
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id`;
    const values = [];
    if (status && status !== 'All') {
      sql += ` WHERE c.status = ?`;
      values.push(status);
    }
    sql += ` ORDER BY c.created_at DESC`;

    const [rows] = await pool.query(sql, values);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching complaints", error: err.message });
  }
};

// Admin: Update complaint (status + remarks)
export const updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    // Accept either camelCase or snake_case from frontend
    const { status, remarks, adminMessage, admin_message } = req.body;

    const adminMsgToSave = adminMessage ?? admin_message ?? null;

    await pool.query(
      "UPDATE complaints SET status = ?, remarks = ?, admin_message = ? WHERE id = ?",
      [status, remarks || null, adminMsgToSave, id]
    );

    // Return the updated complaint including student registration id for admin
    const [rows] = await pool.query(
      `SELECT c.*, s.student_id AS studentIdentifier
       FROM complaints c
       LEFT JOIN students s ON c.student_id = s.id
       WHERE c.id = ?`,
      [id]
    );

    res.json(rows[0] || { message: "Complaint updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error updating complaint", error: err.message });
  }
};
