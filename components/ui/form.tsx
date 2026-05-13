import type { FormHTMLAttributes, HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Form({
  className,
  ...props
}: FormHTMLAttributes<HTMLFormElement>) {
  return <form className={cn("grid gap-5", className)} {...props} />;
}

export function FormMessage({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-sm text-[var(--muted-foreground)]", className)}
      {...props}
    />
  );
}
