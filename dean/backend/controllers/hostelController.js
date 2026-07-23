import pool from "../models/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { addNotification } from "./notificationService.js";

const buildPassword = () => {
  return Math.random().toString(36).slice(-10);
};

export const getHostels = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, hostel_name FROM hostels ORDER BY hostel_name ASC");
    res.json(rows);
  } catch (err) {
    console.error("getHostels error:", err);
    res.status(500).json({ message: "Error fetching hostels", error: err.message });
  }
};

export const createHostel = async (req, res) => {
  try {
    const { hostelName, password } = req.body;
    if (!hostelName) {
      return res.status(400).json({ message: "Hostel name is required" });
    }

    const passwordPlain = password?.trim() || buildPassword();
    const hashedPassword = await bcrypt.hash(passwordPlain, 10);

    const [result] = await pool.query(
      "INSERT INTO hostels (hostel_name, password) VALUES (?, ?)",
      [hostelName, hashedPassword]
    );

    res.status(201).json({
      id: result.insertId,
      hostelName,
      password: passwordPlain,
    });
  } catch (err) {
    console.error("createHostel error:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Hostel name already exists" });
    }
    res.status(500).json({ message: "Error creating hostel", error: err.message });
  }
};

export const updateHostel = async (req, res) => {
  try {
    const { id } = req.params;
    const { hostelName, password } = req.body;

    const [rows] = await pool.query("SELECT * FROM hostels WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Hostel not found" });
    }

    const hostel = rows[0];
    const updatedName = hostelName?.trim() || hostel.hostel_name;
    const updatedPassword = password ? await bcrypt.hash(password, 10) : hostel.password;

    await pool.query(
      "UPDATE hostels SET hostel_name = ?, password = ? WHERE id = ?",
      [updatedName, updatedPassword, id]
    );

    res.json({ id: Number(id), hostelName: updatedName });
  } catch (err) {
    console.error("updateHostel error:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Hostel name already exists" });
    }
    res.status(500).json({ message: "Error updating hostel", error: err.message });
  }
};

export const deleteHostel = async (req, res) => {
  try {
    const { id } = req.params;

    const [complaintCountRows] = await pool.query(
      "SELECT COUNT(*) AS count FROM hostel_complaints WHERE hostel_id = ? AND status IN ('Pending', 'In Progress')",
      [id]
    );
    const unresolvedCount = complaintCountRows[0]?.count || 0;

    if (unresolvedCount > 0) {
      return res.status(400).json({
        message: "Cannot delete hostel while it has unresolved complaints.",
      });
    }

    const [result] = await pool.query("DELETE FROM hostels WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Hostel not found" });
    }

    res.json({ message: "Hostel deleted successfully" });
  } catch (err) {
    console.error("deleteHostel error:", err);
    res.status(500).json({ message: "Error deleting hostel", error: err.message });
  }
};

export const loginHostel = async (req, res) => {
  try {
    const { hostelId, password } = req.body;
    const [rows] = await pool.query("SELECT * FROM hostels WHERE id = ?", [hostelId]);
    if (rows.length === 0) return res.status(400).json({ message: "Invalid hostel or password" });

    const hostel = rows[0];
    const isMatch = await bcrypt.compare(password, hostel.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid hostel or password" });

    const token = jwt.sign({ id: hostel.id, role: "hostel", hostelName: hostel.hostel_name }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({ message: "Hostel login successful", hostelName: hostel.hostel_name, hostelId: hostel.id });
  } catch (err) {
    console.error("Hostel login error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const submitHostelComplaint = async (req, res) => {
  try {
    const hostelId = req.user.id;
    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: "Both title and message are required" });
    }

    const attachmentFilename = req.file?.originalname || null;
    const attachmentPath = req.file?.filename || null;

    const [result] = await pool.query(
      "INSERT INTO hostel_complaints (hostel_id, title, message, status, attachment_filename, attachment_path) VALUES (?, ?, ?, 'Pending', ?, ?)",
      [hostelId, title, message, attachmentFilename, attachmentPath]
    );

    const [rows] = await pool.query("SELECT * FROM hostel_complaints WHERE id = ?", [result.insertId]);
    const complaint = rows[0];
    const responseObj = {
      ...complaint,
      attachment_url: complaint.attachment_path ? `/uploads/${complaint.attachment_path}` : null,
    };

    try {
      addNotification({
        type: "complaint",
        message: `New hostel complaint submitted by ${req.user.hostelName || "hostel"}`,
        link: "/admin/manage-hostel-complaints",
      });
    } catch (e) {
      console.warn("Could not add notification:", e);
    }

    res.status(201).json(responseObj);
  } catch (err) {
    console.error("submitHostelComplaint error:", err);
    res.status(500).json({ message: "Error submitting complaint", error: err.message });
  }
};

export const getMyHostelComplaints = async (req, res) => {
  try {
    const hostelId = req.user.id;
    const [rows] = await pool.query(
      "SELECT * FROM hostel_complaints WHERE hostel_id = ? ORDER BY created_at DESC",
      [hostelId]
    );

    const normalized = rows.map((row) => ({
      ...row,
      attachment_url: row.attachment_path ? `/uploads/${row.attachment_path}` : null,
    }));

    res.json(normalized);
  } catch (err) {
    console.error("getMyHostelComplaints error:", err);
    res.status(500).json({ message: "Error fetching complaints", error: err.message });
  }
};

export const getAllHostelComplaints = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `SELECT hc.*, h.hostel_name AS hostelName
       FROM hostel_complaints hc
       LEFT JOIN hostels h ON hc.hostel_id = h.id`;
    const values = [];
    if (status && status !== 'All') {
      sql += ` WHERE hc.status = ?`;
      values.push(status);
    }
    sql += ` ORDER BY hc.created_at DESC`;

    const [rows] = await pool.query(sql, values);
    const normalized = rows.map((row) => ({
      ...row,
      attachment_url: row.attachment_path ? `/uploads/${row.attachment_path}` : null,
    }));
    res.json(normalized);
  } catch (err) {
    console.error("getAllHostelComplaints error:", err);
    res.status(500).json({ message: "Error fetching hostel complaints", error: err.message });
  }
};

export const updateHostelComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminResponse, admin_response } = req.body;
    const responseText = adminResponse ?? admin_response ?? null;

    await pool.query(
      "UPDATE hostel_complaints SET status = ?, admin_response = ? WHERE id = ?",
      [status, responseText, id]
    );

    const [rows] = await pool.query(
      `SELECT hc.*, h.hostel_name AS hostelName
       FROM hostel_complaints hc
       LEFT JOIN hostels h ON hc.hostel_id = h.id
       WHERE hc.id = ?`,
      [id]
    );

    res.json(rows[0] || { message: "Hostel complaint updated successfully" });
  } catch (err) {
    console.error("updateHostelComplaint error:", err);
    res.status(500).json({ message: "Error updating hostel complaint", error: err.message });
  }
};
