import React, { useEffect, useState, useRef, useContext, useCallback } from "react";
import api from "../api/axios";
import Toast from "./Toast";
import { AuthContext } from "../context/AuthContext";

// NotificationBar
// - Polls /api/notifications
// - Shows a short 2s toast for newly-arrived notifications
// - Bell button opens a dropdown listing notifications with actions
const NotificationBar = ({ placement = "header" }) => {
	const [open, setOpen] = useState(false);
	const [notifications, setNotifications] = useState([]);
	const [toast, setToast] = useState(null);
		const unseenIdsRef = useRef(new Set());
		const initializedRef = useRef(false); // avoid showing toasts on first load

	const { user } = useContext(AuthContext);

	const wrapperClass = placement === "header" ? "flex items-center" : "fixed top-4 right-4 z-50";

	const fetch = useCallback(async () => {
		try {
			const { data } = await api.get("/notifications");
			if (Array.isArray(data)) {
				// detect newly-arrived unread notifications
				const unread = data.filter((n) => !n.read);
				const unreadIds = new Set(unread.map((u) => u.id));

				// find ids that are newly unread compared to previous set
						if (!initializedRef.current) {
							// First fetch: don't show toasts for existing unread items — just record them
							unseenIdsRef.current = unreadIds;
							initializedRef.current = true;
						} else {
							const prev = unseenIdsRef.current;
							for (const id of unreadIds) {
								if (!prev.has(id)) {
									// show a short 2s toast for the first new notification
									const n = data.find((x) => x.id === id);
									// don't show pop-up toasts for admin users (they have the bell)
									if (!user || user.role !== "admin") {
										setToast({ message: n.message, type: n.type || "info" });
									}

									// broadcast a DOM event so other parts of the UI (student pages) can react
									try {
										window.dispatchEvent(new CustomEvent("notification:received", { detail: n }));
									} catch (e) {
										// ignore if running in non-browser environment
									}
									break;
								}
							}

							unseenIdsRef.current = unreadIds;
						}
				setNotifications(data);
			}
			} catch {
				// silently ignore to avoid noisy console output
			}
	}, [user]);

	useEffect(() => {
		fetch();
		const iv = setInterval(fetch, 5000); // poll every 5s
		return () => clearInterval(iv);
	}, [fetch]);

	const markRead = async (id) => {
		try {
			await api.put(`/notifications/${id}/read`);
			setNotifications((prev) => prev.map((p) => (p.id === id ? { ...p, read: true } : p)));
			unseenIdsRef.current.delete(id);
		} catch (e) {
			console.warn(e);
		}
	};

	const remove = async (id) => {
		if (!window.confirm("Remove this notification?")) return;

		try {
			await api.delete(`/notifications/${id}`);
			setNotifications((prev) => prev.filter((p) => p.id !== id));
			unseenIdsRef.current.delete(id);
		} catch (e) {
			console.warn(e);
		}
	};

	const clearAll = async () => {
		if (!window.confirm("Clear all notifications? This cannot be undone.")) return;

		try {
			await api.delete(`/notifications`);
			setNotifications([]);
			unseenIdsRef.current.clear();
		} catch (e) {
			console.warn(e);
		}
	};

	const unreadCount = notifications.filter((n) => !n.read).length;

	return (
		<div className={wrapperClass}>
			<Toast
				message={toast?.message || ""}
				type={toast?.type === "error" ? "error" : "success"}
				onClose={() => setToast(null)}
				duration={2000}
			/>

			<div className="relative">
				<button
					onClick={() => setOpen((s) => !s)}
					className="relative bg-gray-800 text-white px-3 py-2 rounded-lg shadow hover:bg-gray-700 flex items-center gap-2"
					aria-label="Notifications"
				>
					<span className="text-lg">🔔</span>
					{unreadCount > 0 && (
						<span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full px-2 text-xs">{unreadCount}</span>
					)}
				</button>

				{open && (
					<div className="absolute right-0 mt-2 w-80 bg-white text-gray-900 rounded-lg shadow-lg border">
						<div className="p-3 border-b flex justify-between items-center">
							<strong>Notifications</strong>
							<div className="flex items-center gap-2">
								<button onClick={clearAll} className="text-sm text-red-600 hover:underline">Clear all</button>
							</div>
						</div>

						<div className="max-h-64 overflow-y-auto">
							{notifications.length === 0 && (
								<div className="p-4 text-sm text-gray-500">No notifications</div>
							)}

							{notifications.map((n) => (
								<div key={n.id} className={`p-3 border-b flex justify-between items-start ${!n.read ? "bg-gray-50" : "bg-white"}`}>
									<div className="flex-1">
										<div className="text-sm font-medium">{n.message}</div>
										<div className="text-xs text-gray-500">{new Date(n.createdAt).toLocaleString()}</div>
									</div>
									<div className="ml-3 flex flex-col items-end gap-2">
										{!n.read && (
											<button onClick={() => markRead(n.id)} className="text-xs text-indigo-600 hover:underline">Mark read</button>
										)}
										<button onClick={() => remove(n.id)} className="text-xs text-red-600 hover:underline">Remove</button>
									</div>
								</div>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default NotificationBar;
