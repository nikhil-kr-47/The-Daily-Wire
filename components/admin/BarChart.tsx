export default function BarChart({
  data,
}: {
  data: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  if (data.length === 0) {
    return <p className="text-sm text-ink-muted">Nothing to show yet.</p>;
  }

  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label}>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="font-medium truncate pr-2">{d.label}</span>
            <span className="text-ink-muted shrink-0">{d.value.toLocaleString()}</span>
          </div>
          <div className="h-2 bg-paper rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all"
              style={{ width: `${Math.max(4, (d.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
