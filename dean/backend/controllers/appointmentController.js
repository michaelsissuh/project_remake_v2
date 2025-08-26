import db from "../models/db.js";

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

    res.status(201).json({
      id: result.insertId,
      studentId,
      date,
      time,
      reason,
      status: "Pending",
    });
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
    const [rows] = await db.query(
      `SELECT a.*, s.student_id AS studentIdentifier
       FROM appointments a
       JOIN students s ON a.student_id = s.id
       ORDER BY a.date DESC`
    );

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
    const { status } = req.body;

    if (!["Approved", "Declined"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    await db.query("UPDATE appointments SET status = ? WHERE id = ?", [
      status,
      id,
    ]);

    res.json({ id, status });
  } catch (err) {
    console.error("Error updating appointment status:", err);
    res.status(500).json({ message: "Server error" });
  }
};
