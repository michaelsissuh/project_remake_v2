import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../models/db.js";
import { isEmailFormatValid, validateEmailDomain } from "../utils/emailValidator.js";

const sendVisitorToken = (res, visitor) => {
  const token = jwt.sign({ id: visitor.id, role: "visitor" }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
  });
};

export const registerVisitor = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    if (!isEmailFormatValid(email)) {
      return res.status(400).json({ message: "Email is not valid or does not exist" });
    }

    const domainIsValid = await validateEmailDomain(email);
    if (!domainIsValid) {
      return res.status(400).json({ message: "Email is not valid or does not exist" });
    }

    const [existing] = await pool.query("SELECT id FROM visitors WHERE email = ?", [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "A visitor with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query("INSERT INTO visitors (name, email, password) VALUES (?, ?, ?)", [
      name,
      email,
      hashedPassword,
    ]);

    const [newVisitorRows] = await pool.query("SELECT id, name, email FROM visitors WHERE email = ?", [email]);
    const visitor = newVisitorRows[0];

    sendVisitorToken(res, visitor);
    res.json({ message: "Visitor registered successfully", visitor });
  } catch (err) {
    console.error("registerVisitor error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const loginVisitor = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const [rows] = await pool.query("SELECT * FROM visitors WHERE email = ?", [email]);
    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const visitor = rows[0];
    const isMatch = await bcrypt.compare(password, visitor.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    sendVisitorToken(res, visitor);
    res.json({ message: "Login successful", visitor: { id: visitor.id, name: visitor.name, email: visitor.email } });
  } catch (err) {
    console.error("loginVisitor error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getVenues = async (req, res) => {
  try {
    const [venues] = await pool.query("SELECT id, name, location, capacity FROM venues ORDER BY name");
    res.json(venues);
  } catch (err) {
    console.error("getVenues error:", err);
    res.status(500).json({ message: "Could not load venues", error: err.message });
  }
};

export const checkAvailability = async (req, res) => {
  try {
    const { venueId, date, time } = req.query;
    if (!venueId || !date || !time) {
      return res.status(400).json({ message: "Venue, date and time are required" });
    }

    const [rows] = await pool.query(
      `SELECT id FROM visitor_bookings WHERE venue_id = ? AND date = ? AND time = ? AND status IN ('Pending', 'Approved', 'Rescheduled')`,
      [venueId, date, time]
    );

    res.json({ available: rows.length === 0, conflicts: rows.length });
  } catch (err) {
    console.error("checkAvailability error:", err);
    res.status(500).json({ message: "Could not check availability", error: err.message });
  }
};

export const createVisitorBooking = async (req, res) => {
  try {
    const { venueId, date, time, purpose } = req.body;
    const visitorId = req.user.id;

    if (!venueId || !date || !time || !purpose) {
      return res.status(400).json({ message: "Venue, date, time, and purpose are required" });
    }

    const [conflicts] = await pool.query(
      `SELECT id FROM visitor_bookings WHERE venue_id = ? AND date = ? AND time = ? AND status IN ('Pending', 'Approved', 'Rescheduled')`,
      [venueId, date, time]
    );

    if (conflicts.length > 0) {
      return res.status(409).json({ message: "This venue is already booked for the selected date and time" });
    }

    const attachmentPath = req.file ? req.file.filename : null;

    const [result] = await pool.query(
      `INSERT INTO visitor_bookings (visitor_id, venue_id, date, time, purpose, attachment_path) VALUES (?, ?, ?, ?, ?, ?)`,
      [visitorId, venueId, date, time, purpose, attachmentPath]
    );

    const [rows] = await pool.query(
      `SELECT vb.id, vb.date, vb.time, vb.purpose, vb.status, vb.attachment_path, v.name AS venue_name FROM visitor_bookings vb JOIN venues v ON vb.venue_id = v.id WHERE vb.id = ?`,
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("createVisitorBooking error:", err);
    res.status(500).json({ message: "Could not create booking", error: err.message });
  }
};

export const getMyVisitorBookings = async (req, res) => {
  try {
    const visitorId = req.user.id;
    const [rows] = await pool.query(
      `SELECT vb.id, vb.date, vb.time, vb.purpose, vb.status, vb.admin_message, vb.attachment_path, v.name AS venue_name FROM visitor_bookings vb JOIN venues v ON vb.venue_id = v.id WHERE vb.visitor_id = ? ORDER BY vb.date DESC, vb.time DESC`,
      [visitorId]
    );

    const origin = `${req.protocol}://${req.get("host")}`;
    const bookings = rows.map((row) => ({
      ...row,
      attachment_url: row.attachment_path ? `${origin}/uploads/${row.attachment_path}` : null,
    }));

    res.json(bookings);
  } catch (err) {
    console.error("getMyVisitorBookings error:", err);
    res.status(500).json({ message: "Could not load bookings", error: err.message });
  }
};

export const getAllVisitorBookings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT vb.id, vb.date, vb.time, vb.purpose, vb.status, vb.admin_message, vb.attachment_path, v.name AS venue_name, vi.name AS visitor_name, vi.email AS visitor_email FROM visitor_bookings vb JOIN venues v ON vb.venue_id = v.id JOIN visitors vi ON vb.visitor_id = vi.id ORDER BY vb.date DESC, vb.time DESC`,
      []
    );

    const origin = `${req.protocol}://${req.get("host")}`;
    const bookings = rows.map((row) => ({
      ...row,
      attachment_url: row.attachment_path ? `${origin}/uploads/${row.attachment_path}` : null,
    }));
    res.json(bookings);
  } catch (err) {
    console.error("getAllVisitorBookings error:", err);
    res.status(500).json({ message: "Could not load visitor bookings", error: err.message });
  }
};

export const updateVisitorBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminMessage, rescheduleDate, rescheduleTime } = req.body;

    if (!id || !status) {
      return res.status(400).json({ message: "Booking id and status are required" });
    }

    if (!["Approved", "Declined", "Rescheduled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const fields = ["status = ?", "admin_message = ?"];
    const values = [status, adminMessage || null];

    if (rescheduleDate) {
      fields.push("date = ?");
      values.push(rescheduleDate);
    }
    if (rescheduleTime) {
      fields.push("time = ?");
      values.push(rescheduleTime);
    }

    values.push(id);
    const sql = `UPDATE visitor_bookings SET ${fields.join(", ")} WHERE id = ?`;
    await pool.query(sql, values);

    res.json({ message: "Booking status updated" });
  } catch (err) {
    console.error("updateVisitorBookingStatus error:", err);
    res.status(500).json({ message: "Could not update booking status", error: err.message });
  }
};
