// Simple in-memory notification service for prototype/demo purposes
// Keeps notifications in process memory. Restarting the server will clear them.

let nextId = 1;
const notifications = [];

export const addNotification = ({ type = "info", message = "", link = null }) => {
  const n = {
    id: String(nextId++),
    type,
    message,
    link,
    read: false,
    addressed: false,
    createdAt: new Date(),
  };
  // newest first
  notifications.unshift(n);
  return n;
};

export const getNotifications = () => {
  // return a shallow copy to avoid accidental mutation
  return notifications.slice();
};

export const markAsRead = (id) => {
  const item = notifications.find((n) => n.id === String(id));
  if (item) {
    item.read = true;
    return true;
  }
  return false;
};

export const clearNotification = (id) => {
  const idx = notifications.findIndex((n) => n.id === String(id));
  if (idx >= 0) {
    notifications.splice(idx, 1);
    return true;
  }
  return false;
};

export const clearAll = () => {
  notifications.length = 0;
};
