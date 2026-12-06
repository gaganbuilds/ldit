import { CheckCircleIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface ApplicationProgressProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
}

const steps = [
  { number: 1, label: "Personal" },
  { number: 2, label: "Education" },
  { number: 3, label: "Skills & Interests" },
  { number: 4, label: "Motivation" },
  { number: 5, label: "Review" },
] as const;

export function ApplicationProgress({ currentStep }: ApplicationProgressProps) {
  const percentage = Math.round((currentStep / steps.length) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-medium text-foreground-muted">
        <span>
          Step {currentStep} of {steps.length} &middot;{" "}
          <span className="text-foreground">
            {steps[currentStep - 1]?.label}
          </span>
        </span>
        <span className="font-mono">{percentage}%</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
        <div
          className="h-full rounded-full bg-accent transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Step pills */}
      <ol className="grid grid-cols-5 gap-2">
        {steps.map((step) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;

          return (
            <li
              key={step.number}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors",
                isActive &&
                  "border-accent-border bg-accent-soft font-semibold text-accent",
                isCompleted &&
                  "border-border bg-surface text-foreground",
                !isActive &&
                  !isCompleted &&
                  "border-border bg-surface-muted/60 text-foreground-muted"
              )}
            >
              {isCompleted ? (
                <CheckCircleIcon size={14} className="shrink-0 text-accent" />
              ) : (
                <span className="font-mono text-[11px] font-semibold">
                  0{step.number}
                </span>
              )}
              <span className="hidden truncate sm:inline">{step.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
