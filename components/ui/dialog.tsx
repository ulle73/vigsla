"use client";

import type { DialogHTMLAttributes, HTMLAttributes } from "react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DialogProps extends DialogHTMLAttributes<HTMLDialogElement> {
  triggerLabel: string;
}

export function Dialog({
  children,
  className,
  triggerLabel,
  ...props
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button onClick={() => dialogRef.current?.showModal()} type="button">
        {triggerLabel}
      </Button>
      <dialog
        className={cn(
          "w-full max-w-lg rounded-md border border-[var(--border)] p-0",
          className,
        )}
        ref={dialogRef}
        {...props}
      >
        {children}
      </dialog>
    </>
  );
}

export function DialogContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("grid gap-5 bg-white p-6", className)} {...props} />
  );
}

export function DialogTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-xl font-semibold", className)} {...props} />;
}
