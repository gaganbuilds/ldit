import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types/database";

const statusStyles: Record<ApplicationStatus, string> = {
  NEW: "border-accent-border bg-accent-soft text-accent",
  UNDER_REVIEW: "border-amber-200 bg-amber-50 text-amber-800",
  SHORTLISTED: "border-blue-200 bg-blue-50 text-blue-800",
  INTERVIEW_SCHEDULED: "border-indigo-200 bg-indigo-50 text-indigo-800",
  ACCEPTED: "border-emerald-300 bg-emerald-100 text-emerald-900",
  REJECTED: "border-red-200 bg-red-50 text-red-800",
  WITHDRAWN: "border-border-strong bg-surface-muted text-foreground-muted",
};

const statusLabels: Record<ApplicationStatus, string> = {
  NEW: "New",
  UNDER_REVIEW: "Under Review",
  SHORTLISTED: "Shortlisted",
  INTERVIEW_SCHEDULED: "Interview Scheduled",
  ACCEPTED: "Selected",
  REJECTED: "Rejected",
  WITHDRAWN: "Withdrawn",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        statusStyles[status] ?? "border-border bg-surface-muted text-foreground"
      )}
    >
      {statusLabels[status] ?? status}
    </span>
  );
}
