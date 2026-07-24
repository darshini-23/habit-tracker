const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getStatus: () => request("/status"),
  getNotifications: () => request("/notifications"),
  markRead: (id) => request(`/notifications/${id}/read`, { method: "POST" }),
  markAllRead: () => request("/notifications/read-all", { method: "POST" }),
  logFood: (food_name, category) =>
    request("/food", {
      method: "POST",
      body: JSON.stringify({ food_name, category })
    }),
  logWater: (amount_ml = 250) =>
    request("/water", { method: "POST", body: JSON.stringify({ amount_ml }) }),
  logPlant: () => request("/plant", { method: "POST" }),
  getFoodHistory: () => request("/food"),
  updateSettings: (settings) =>
    request("/status/settings", { method: "PUT", body: JSON.stringify(settings) })
};
