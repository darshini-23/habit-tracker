export default function GaugeCard({
  label,
  sublabel,
  hoursSince,
  reminderHours,
  color,
  glyph,
  onLog,
  actionLabel
}) {
  const safeHours = hoursSince === null || hoursSince === Infinity ? reminderHours : hoursSince;
  const ratio = Math.min(safeHours / reminderHours, 1);
  const isOverdue = safeHours >= reminderHours;

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);

  return (
    <div className="bg-forest-card border border-forest-line rounded-2xl p-5 flex flex-col items-center gap-3">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke="#3A5943"
            strokeWidth="8"
          />
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke={isOverdue ? "#D1512E" : color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl">{glyph}</span>
          <span className="font-mono text-xs text-ink/70 mt-1">
            {hoursSince === null
              ? "—"
              : hoursSince === Infinity
              ? "no log yet"
              : `${hoursSince.toFixed(1)}h`}
          </span>
        </div>
      </div>
      <div className="text-center">
        <p className="font-display font-semibold text-ink text-lg">{label}</p>
        <p className="text-ink/50 text-xs font-body">{sublabel}</p>
      </div>
      <button
        onClick={onLog}
        className="mt-1 w-full rounded-full border border-forest-line px-4 py-2 text-sm font-body font-medium text-ink hover:border-current transition-colors"
        style={{ color }}
      >
        {actionLabel}
      </button>
    </div>
  );
}
