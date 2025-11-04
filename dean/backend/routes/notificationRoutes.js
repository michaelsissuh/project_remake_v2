import express from "express";
import {
  fetchNotifications,
  markNotificationRead,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", fetchNotifications);
router.put("/:id/read", markNotificationRead);
router.delete("/:id", deleteNotification);
router.delete("/", deleteAllNotifications);

export default router;
