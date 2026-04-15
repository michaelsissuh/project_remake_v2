import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import {
  registerVisitor,
  loginVisitor,
  getVenues,
  checkAvailability,
  createVisitorBooking,
  getMyVisitorBookings,
  getAllVisitorBookings,
  updateVisitorBookingStatus,
} from "../controllers/visitorController.js";
import { protectVisitor, protectAdmin } from "../middleware/authMiddleware.js";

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

router.post("/signup", registerVisitor);
router.post("/login", loginVisitor);
router.get("/venues", getVenues);
router.get("/availability", checkAvailability);
router.post("/bookings", protectVisitor, upload.single("document"), createVisitorBooking);
router.get("/bookings/my", protectVisitor, getMyVisitorBookings);
router.get("/bookings/admin", protectAdmin, getAllVisitorBookings);
router.put("/bookings/admin/:id", protectAdmin, updateVisitorBookingStatus);

export default router;
