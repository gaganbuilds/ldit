import * as React from "react";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  label?: string;
  variant?: "inline" | "card" | "page";
  className?: string;
}

export function LoadingState({
  label = "Loading...",
  variant = "inline",
  className,
}: LoadingStateProps) {
  const spinner = (
    <span
      aria-hidden="true"
      className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent"
    />
  );

  if (variant === "inline") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "inline-flex items-center gap-2.5 text-sm text-foreground-muted",
          className
        )}
      >
        {spinner}
        <span>{label}</span>
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface p-8 text-center shadow-xs",
          className
        )}
      >
        {spinner}
        <p className="text-sm font-medium text-foreground-muted">{label}</p>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-[40vh] w-full flex-col items-center justify-center gap-3 px-4 py-12 text-center",
        className
      )}
    >
      {spinner}
      <p className="text-sm font-medium text-foreground-muted">{label}</p>
    </div>
  );
}
