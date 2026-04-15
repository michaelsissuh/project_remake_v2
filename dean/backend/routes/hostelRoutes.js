import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import {
  createHostel,
  getHostels,
  updateHostel,
  deleteHostel,
  submitHostelComplaint,
  getMyHostelComplaints,
  getAllHostelComplaints,
  updateHostelComplaint,
} from "../controllers/hostelController.js";
import { protectAdmin, protectHostel } from "../middleware/authMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_.-]/g, "");
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, JPG, JPEG and PNG files are allowed."));
    }
  },
});

const router = express.Router();

// Public hostel list for login dropdown
router.get("/", getHostels);

// Admin-managed hostels
router.post("/", protectAdmin, createHostel);
router.put("/:id", protectAdmin, updateHostel);
router.delete("/:id", protectAdmin, deleteHostel);

// Hostel manager complaint flow
router.post("/complaints", protectHostel, upload.single("attachment"), submitHostelComplaint);
router.get("/complaints/my", protectHostel, getMyHostelComplaints);

// Admin hostel complaint review
router.get("/complaints/admin", protectAdmin, getAllHostelComplaints);
router.put("/complaints/:id", protectAdmin, updateHostelComplaint);

export default router;
