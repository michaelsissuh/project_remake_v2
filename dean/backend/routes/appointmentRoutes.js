import express from "express";
import {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  updateAppointmentStatus,
} from "../controllers/appointmentController.js";
import { protectStudent, protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ---------------- Student Routes ----------------
// Student creates appointment
router.post("/student", protectStudent, createAppointment);

// Student fetches their own appointments
router.get("/student/my", protectStudent, getMyAppointments);

// ---------------- Admin Routes ----------------
// Admin fetches all appointments
router.get("/admin", protectAdmin, getAllAppointments);

// Admin updates appointment status (approve/decline)
router.put("/admin/:id", protectAdmin, updateAppointmentStatus);

export default router;
