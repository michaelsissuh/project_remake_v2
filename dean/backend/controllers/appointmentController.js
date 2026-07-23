import db from "../models/db.js";
import { addNotification } from "./notificationService.js";

// ---------------- Student Controllers ----------------

// Student: Create appointment
export const createAppointment = async (req, res) => {
  try {
    const { date, time, reason } = req.body;
    const studentId = req.user.id; // comes from JWT

    const [result] = await db.query(
      "INSERT INTO appointments (student_id, date, time, reason, status) VALUES (?, ?, ?, ?, ?)",
      [studentId, date, time, reason, "Pending"]
    );

    const payload = {
      id: result.insertId,
      studentId,
      date,
      time,
      reason,
      status: "Pending",
    };

    // Add an in-memory notification for admin
    try {
      addNotification({
        type: "appointment",
        message: `New appointment requested by student ${studentId} on ${date} ${time}`,
        link: `/admin/manage-appointments`,
      });
    } catch (e) {
      console.warn("Could not add notification:", e);
    }

    res.status(201).json(payload);
  } catch (err) {
    console.error("Error creating appointment:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Student: Get my appointments
export const getMyAppointments = async (req, res) => {
  try {
    const studentId = req.user.id;
    const [rows] = await db.query(
      "SELECT * FROM appointments WHERE student_id = ? ORDER BY date DESC",
      [studentId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching my appointments:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------- Admin Controllers ----------------

// Admin: Get all appointments (with student details)
// Admin: Get all appointments
export const getAllAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `SELECT a.*, s.student_id AS studentIdentifier
       FROM appointments a
       JOIN students s ON a.student_id = s.id`;
    const values = [];
    if (status && status !== 'All') {
      sql += ` WHERE a.status = ?`;
      values.push(status);
    }
    sql += ` ORDER BY a.date DESC`;

    const [rows] = await db.query(sql, values);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching all appointments:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};



// Admin: Update appointment status
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    // Accept optional fields for rescheduling and admin message
    const { status, rescheduleDate, rescheduleTime, adminMessage } = req.body;

    // Allow 'Rescheduled' as a valid admin action so admin can update date/time
    if (!["Approved", "Declined", "Rescheduled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // Build dynamic query to only update provided fields
    const fields = ["status = ?"];
    const values = [status];

    if (rescheduleDate) {
      fields.push("date = ?");
      values.push(rescheduleDate);
    }

    if (rescheduleTime) {
      fields.push("time = ?");
      values.push(rescheduleTime);
    }

    // If adminMessage is provided, attempt to persist it.
    // If the DB column doesn't exist, try to add it (best-effort).
    if (typeof adminMessage === "string") {
      try {
        const [cols] = await db.query("SHOW COLUMNS FROM appointments LIKE 'admin_message'");
        if (Array.isArray(cols) && cols.length > 0) {
          fields.push("admin_message = ?");
          values.push(adminMessage);
        } else {
          // Try to add the column then persist the message
          try {
            await db.query("ALTER TABLE appointments ADD COLUMN admin_message TEXT");
            fields.push("admin_message = ?");
            values.push(adminMessage);
            console.log("Added admin_message column to appointments table and will persist adminMessage.");
          } catch (alterErr) {
            // If altering fails, log and continue without persisting the message
            console.warn("Could not add admin_message column; skipping DB update for adminMessage:", alterErr.message || alterErr);
          }
        }
      } catch (e) {
        console.warn("Error checking for admin_message column, skipping adminMessage DB update:", e.message || e);
      }
    }

    values.push(id);

    const sql = `UPDATE appointments SET ${fields.join(", ")} WHERE id = ?`;
  // Debug log to help diagnose 500 errors from client
  console.log("Executing SQL:", sql, "values:", values);
  await db.query(sql, values);

    // Try to notify (in-memory) so student/admin sees update in UI (best-effort)
    try {
      // fetch appointment to include student identifier in notification
      const [rows] = await db.query("SELECT * FROM appointments WHERE id = ?", [id]);
      const appt = rows && rows[0];
      if (appt) {
        addNotification({
          type: "appointment",
          message: `Appointment #${id} for student ${appt.student_id} was ${status}.` +
            (rescheduleDate ? ` Rescheduled to ${rescheduleDate} ${rescheduleTime || ''}.` : '') +
            (adminMessage ? ` Message: ${adminMessage}` : ''),
          link: `/student/appointments`,
        });
      }
    } catch (e) {
      console.warn("Could not add notification after status update:", e);
    }

    res.json({ id, status, rescheduleDate, rescheduleTime });
  } catch (err) {
    console.error("Error updating appointment status:", err);
    res.status(500).json({ message: "Server error" });
  }
};
