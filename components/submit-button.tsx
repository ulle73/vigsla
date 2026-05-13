"use client";

import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

import { cn } from "@/lib/utils";

type SubmitButtonVariant = "primary" | "secondary";

interface SubmitButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pendingLabel?: string;
  variant?: SubmitButtonVariant;
}

const variants: Record<SubmitButtonVariant, string> = {
  primary: "button-primary",
  secondary: "button-secondary",
};

export function SubmitButton({
  children,
  className,
  disabled,
  pendingLabel = "Sparar...",
  variant = "primary",
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      className={cn(variants[variant], pending && "opacity-70", className)}
      disabled={disabled || pending}
      type="submit"
      {...props}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
