import express from "express";
import {
  submitSuggestion,
  getMySuggestions,
  getAllSuggestions,
} from "../controllers/suggestionsController.js";
import { protectStudent, protectAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student
router.post("/", protectStudent, submitSuggestion);
router.get("/my", protectStudent, getMySuggestions);

// Admin
router.get("/admin", protectAdmin, getAllSuggestions);

export default router;
