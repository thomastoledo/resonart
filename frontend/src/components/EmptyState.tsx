import type { PropsWithChildren } from "react";

export function EmptyState({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <div className="panel empty-state">
      <h2>{title}</h2>
      <div className="muted">{children}</div>
    </div>
  );
}
