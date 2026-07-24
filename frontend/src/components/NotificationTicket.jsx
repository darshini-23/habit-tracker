const TYPE_META = {
  unhealthy_food: { glyph: "⚠", color: "#D1512E", label: "Food alert" },
  drink_water: { glyph: "◍", color: "#4FA8A0", label: "Hydration" },
  water_plant: { glyph: "✦", color: "#E8A33D", label: "Plant care" }
};

export default function NotificationTicket({ notification, onDismiss }) {
  const meta = TYPE_META[notification.type] || {
    glyph: "•",
    color: "#8FBE7A",
    label: "Reminder"
  };

  return (
    <div className="ticket-edge bg-kraft text-forest-deep rounded-b-lg rounded-t-sm shadow-lg px-4 pt-4 pb-3 w-full max-w-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <span
            className="text-lg leading-none mt-0.5"
            style={{ color: meta.color }}
          >
            {meta.glyph}
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-forest-deep/60">
              {meta.label}
            </p>
            <p className="font-body text-sm mt-1 leading-snug">
              {notification.message}
            </p>
          </div>
        </div>
        <button
          onClick={() => onDismiss(notification.id)}
          className="text-forest-deep/40 hover:text-forest-deep font-mono text-xs shrink-0"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
