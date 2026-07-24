import { useState } from "react";

const QUICK_HEALTHY = ["Salad", "Fruit", "Nuts", "Yogurt"];
const QUICK_UNHEALTHY = ["Fried snack", "Soda", "Fast food", "Sweets"];

export default function FoodLogger({ onLog }) {
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState("healthy");

  const submitCustom = (e) => {
    e.preventDefault();
    if (!customName.trim()) return;
    onLog(customName.trim(), customCategory);
    setCustomName("");
  };

  return (
    <div className="bg-forest-card border border-forest-line rounded-2xl p-5">
      <p className="font-display font-semibold text-ink text-lg mb-1">
        Log what you ate
      </p>
      <p className="text-ink/50 text-xs font-body mb-4">
        Unhealthy picks trigger an instant alert ticket.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-moss mb-2">
            Healthy
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_HEALTHY.map((item) => (
              <button
                key={item}
                onClick={() => onLog(item, "healthy")}
                className="text-xs font-body px-3 py-1.5 rounded-full border border-moss/40 text-moss hover:bg-moss/10 transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-alert mb-2">
            Unhealthy
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_UNHEALTHY.map((item) => (
              <button
                key={item}
                onClick={() => onLog(item, "unhealthy")}
                className="text-xs font-body px-3 py-1.5 rounded-full border border-alert/40 text-alert hover:bg-alert/10 transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={submitCustom} className="flex gap-2">
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          placeholder="Something else..."
          className="flex-1 bg-forest-panel border border-forest-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink/30 font-body focus:outline-none focus:ring-2 focus:ring-water"
        />
        <select
          value={customCategory}
          onChange={(e) => setCustomCategory(e.target.value)}
          className="bg-forest-panel border border-forest-line rounded-lg px-2 text-sm text-ink font-body focus:outline-none focus:ring-2 focus:ring-water"
        >
          <option value="healthy">Healthy</option>
          <option value="unhealthy">Unhealthy</option>
        </select>
        <button
          type="submit"
          className="bg-water text-forest-deep font-body font-semibold text-sm px-4 rounded-lg hover:brightness-110 transition"
        >
          Log
        </button>
      </form>
    </div>
  );
}
