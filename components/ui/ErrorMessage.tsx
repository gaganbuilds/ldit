import * as React from "react";
import { cn } from "@/lib/utils";

export interface ErrorMessageProps {
  message?: string | null;
  title?: string;
  variant?: "inline" | "banner";
  onRetry?: () => void;
  className?: string;
  id?: string;
}

export function ErrorMessage({
  message,
  title,
  variant = "inline",
  onRetry,
  className,
  id,
}: ErrorMessageProps) {
  if (!message) return null;

  if (variant === "inline") {
    return (
      <p
        id={id}
        role="alert"
        className={cn("mt-1.5 text-xs font-medium text-danger", className)}
      >
        {message}
      </p>
    );
  }

  return (
    <div
      id={id}
      role="alert"
      className={cn(
        "rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger",
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          {title && <p className="font-semibold">{title}</p>}
          <p className="text-danger/90">{message}</p>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-md border border-danger-border bg-surface px-2.5 py-1 text-xs font-medium text-danger transition-colors hover:bg-danger-soft cursor-pointer"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
