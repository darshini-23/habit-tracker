import { useEffect, useRef, useState } from "react";
import { api } from "./api";
import GaugeCard from "./components/GaugeCard";
import FoodLogger from "./components/FoodLogger";
import NotificationTicket from "./components/NotificationTicket";
import Ledger from "./components/Ledger";

const POLL_MS = 20000;
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export default function App() {
  const [status, setStatus] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [error, setError] = useState(null);
  const seenNotificationIds = useRef(new Set());

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const refresh = async () => {
    try {
      const [statusData, notifData, foodData, waterData, plantData] =
        await Promise.all([
          api.getStatus(),
          api.getNotifications(),
          api.getFoodHistory(),
          fetch(`${API_URL}/water`).then((r) => r.json()),
          fetch(`${API_URL}/plant`).then((r) => r.json())
        ]);

      setStatus(statusData);
      setNotifications(notifData);
      setError(null);

      if ("Notification" in window && Notification.permission === "granted") {
        for (const n of notifData) {
          if (!seenNotificationIds.current.has(n.id)) {
            seenNotificationIds.current.add(n.id);
            new Notification("Habit Tracker", { body: n.message });
          }
        }
      }

      const combined = [
        ...foodData.map((f) => ({
          kind: "food",
          id: f.id,
          created_at: f.created_at,
          icon: f.category === "unhealthy" ? "⚠" : "🌿",
          label: `${f.food_name} (${f.category})`
        })),
        ...waterData.map((w) => ({
          kind: "water",
          id: w.id,
          created_at: w.created_at,
          icon: "◍",
          label: `Drank ${w.amount_ml}ml water`
        })),
        ...plantData.map((p) => ({
          kind: "plant",
          id: p.id,
          created_at: p.created_at,
          icon: "✦",
          label: "Watered the plant"
        }))
      ]
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .filter((e) => {
          const d = new Date(e.created_at + "Z");
          const now = new Date();
          return d.toDateString() === now.toDateString();
        });

      setLedgerEntries(combined);
    } catch (err) {
      setError(
        "Can't reach the API. Is the backend running on http://localhost:4000?"
      );
    }
  };

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, POLL_MS);
    return () => clearInterval(interval);
  }, []);

  const handleLogFood = async (food_name, category) => {
    await api.logFood(food_name, category);
    refresh();
  };

  const handleLogWater = async () => {
    await api.logWater(250);
    refresh();
  };

  const handleLogPlant = async () => {
    await api.logPlant();
    refresh();
  };

  const dismissNotification = async (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await api.markRead(id);
  };

  return (
    <div className="min-h-screen text-ink font-body">
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-4 items-end pointer-events-none">
        {notifications.slice(0, 4).map((n) => (
          <div key={n.id} className="pointer-events-auto">
            <NotificationTicket notification={n} onDismiss={dismissNotification} />
          </div>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <header className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-moss mb-2">
            Desk Greenhouse
          </p>
          <h1 className="font-display text-4xl font-semibold text-ink">
            Habit Tracker
          </h1>
          <p className="text-ink/50 mt-2 font-body">
            Track meals, water, and your office plant — three living things
            that need looking after, including you.
          </p>
        </header>

        {error && (
          <div className="mb-8 bg-alert/10 border border-alert/40 text-alert rounded-xl px-4 py-3 text-sm font-body">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
          <GaugeCard
            label="Water"
            sublabel="Stay hydrated at your desk"
            hoursSince={status ? status.hours_since_water : null}
            reminderHours={status ? status.settings.water_reminder_hours : 2}
            color="#4FA8A0"
            glyph="◍"
            onLog={handleLogWater}
            actionLabel="I drank water"
          />
          <GaugeCard
            label="Plant"
            sublabel="Keep the desk greenery alive"
            hoursSince={status ? status.hours_since_plant : null}
            reminderHours={status ? status.settings.plant_reminder_hours : 24}
            color="#E8A33D"
            glyph="✦"
            onLog={handleLogPlant}
            actionLabel="I watered it"
          />
        </div>

        <div className="mb-6">
          <FoodLogger onLog={handleLogFood} />
        </div>

        <Ledger entries={ledgerEntries} />

        <footer className="mt-10 text-center text-ink/30 text-xs font-mono">
          Checks run every 5 minutes on the server · refreshes every 20s here
        </footer>
      </div>
    </div>
  );
}
