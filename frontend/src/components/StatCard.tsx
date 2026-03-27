export function StatCard({
  label,
  value,
  tone
}: {
  label: string;
  value: string | number;
  tone?: string;
}) {
  return (
    <div className="panel">
      <div className="muted">{label}</div>
      <div className="kpi-value" style={tone ? { color: tone } : undefined}>
        {value}
      </div>
    </div>
  );
}
