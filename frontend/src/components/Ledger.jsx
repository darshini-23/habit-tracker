function formatTime(dateStr) {
  const d = new Date(dateStr + "Z");
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export default function Ledger({ entries }) {
  return (
    <div className="bg-forest-card border border-forest-line rounded-2xl p-5">
      <p className="font-display font-semibold text-ink text-lg mb-3">
        Today's log
      </p>
      {entries.length === 0 ? (
        <p className="text-ink/40 text-sm font-body">
          Nothing logged yet. Start with the panels above.
        </p>
      ) : (
        <ul className="divide-y divide-forest-line font-mono text-xs">
          {entries.map((e) => (
            <li
              key={`${e.kind}-${e.id}`}
              className="py-2 flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-2 text-ink/80">
                <span>{e.icon}</span>
                <span className="font-body">{e.label}</span>
              </span>
              <span className="text-ink/40">{formatTime(e.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
