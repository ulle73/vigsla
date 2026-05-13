import type { DetailsHTMLAttributes, HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function DropdownMenu({
  className,
  ...props
}: DetailsHTMLAttributes<HTMLDetailsElement>) {
  return <details className={cn("relative", className)} {...props} />;
}

export function DropdownMenuTrigger({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <summary
      className={cn(
        "inline-flex min-h-11 cursor-pointer list-none items-center rounded-md border border-[var(--border)] bg-white px-4 text-sm font-medium",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "absolute right-0 z-10 mt-2 min-w-48 rounded-md border border-[var(--border)] bg-white p-2 shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
