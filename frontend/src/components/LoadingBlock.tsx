export function LoadingBlock({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="panel empty-state">
      <p className="muted">{label}</p>
    </div>
  );
}
