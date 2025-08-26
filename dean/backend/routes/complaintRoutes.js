import express from "express";
import {
  submitComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaint,
} from "../controllers/complaintsController.js";
import { protectStudent, protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student
router.post("/", protectStudent, submitComplaint);
router.get("/my", protectStudent, getMyComplaints);

// Admin
router.get("/admin", protectAdmin, getAllComplaints);
router.put("/:id", protectAdmin, updateComplaint);

export default router;
