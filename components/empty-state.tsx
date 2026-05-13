import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-6",
        className,
      )}
    >
      <div className="grid max-w-2xl gap-3">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-sm leading-6 text-[var(--muted-foreground)]">
          {description}
        </p>
        {action ? <div className="pt-2">{action}</div> : null}
      </div>
    </div>
  );
}
