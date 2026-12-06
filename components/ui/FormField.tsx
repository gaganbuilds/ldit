import * as React from "react";
import { cn } from "@/lib/utils";
import { ErrorMessage } from "./ErrorMessage";

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string | null;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  helperText,
  error,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={id}
        className="mb-1.5 text-sm font-medium text-foreground"
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-danger">
            *
          </span>
        )}
      </label>
      {children}
      {helperText && !error && (
        <p id={`${id}-helper`} className="mt-1.5 text-xs text-foreground-muted">
          {helperText}
        </p>
      )}
      <ErrorMessage id={`${id}-error`} message={error} variant="inline" />
    </div>
  );
}

const baseControlClasses =
  "w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          baseControlClasses,
          hasError
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-border-strong hover:border-foreground-muted/60",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, rows = 4, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={hasError || undefined}
        className={cn(
          baseControlClasses,
          "resize-y",
          hasError
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-border-strong hover:border-foreground-muted/60",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError = false, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          baseControlClasses,
          hasError
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-border-strong hover:border-foreground-muted/60",
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = "Select";
