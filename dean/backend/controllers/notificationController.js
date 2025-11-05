import {
	getNotifications,
	markAsRead,
	clearNotification,
	clearAll,
} from "./notificationService.js";

// GET /api/notifications
export const fetchNotifications = (req, res) => {
	try {
		const list = getNotifications();
		res.json(list);
	} catch (err) {
		console.error("fetchNotifications error:", err);
		res.status(500).json({ message: "Error fetching notifications" });
	}
};

// PUT /api/notifications/:id/read
export const markNotificationRead = (req, res) => {
	try {
		const { id } = req.params;
		const ok = markAsRead(id);
		if (!ok) return res.status(404).json({ message: "Notification not found" });
		res.json({ message: "Marked as read" });
	} catch (err) {
		console.error("markNotificationRead error:", err);
		res.status(500).json({ message: "Error marking notification" });
	}
};

// DELETE /api/notifications/:id
export const deleteNotification = (req, res) => {
	try {
		const { id } = req.params;
		const ok = clearNotification(id);
		if (!ok) return res.status(404).json({ message: "Notification not found" });
		res.json({ message: "Deleted" });
	} catch (err) {
		console.error("deleteNotification error:", err);
		res.status(500).json({ message: "Error deleting notification" });
	}
};

// DELETE /api/notifications (clear all)
export const deleteAllNotifications = (req, res) => {
	try {
		clearAll();
		res.json({ message: "All notifications cleared" });
	} catch (err) {
		console.error("deleteAllNotifications error:", err);
		res.status(500).json({ message: "Error clearing notifications" });
	}
};
