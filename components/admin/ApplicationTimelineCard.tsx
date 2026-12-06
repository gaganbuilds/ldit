import { Card } from "@/components/ui";
import type { TimelineEntry } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

export interface ApplicationTimelineCardProps {
  timeline: TimelineEntry[];
}

export function ApplicationTimelineCard({
  timeline,
}: ApplicationTimelineCardProps) {
  return (
    <Card className="space-y-4">
      <div className="border-b border-border pb-3">
        <h3 className="text-sm font-semibold text-foreground">
          Application Timeline
        </h3>
        <p className="mt-0.5 text-xs text-foreground-muted">
          Chronological history of submission, status transitions, and reviews.
        </p>
      </div>

      {timeline.length === 0 ? (
        <p className="py-4 text-center text-xs text-foreground-muted">
          No timeline events recorded yet.
        </p>
      ) : (
        <ol className="relative space-y-5 border-l border-border-strong ml-2.5 pl-6">
          {timeline.map((entry) => (
            <li key={entry.id} className="relative">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -left-[29px] top-1 h-2.5 w-2.5 rounded-full border-2 border-surface",
                  entry.type === "submitted" && "bg-accent",
                  entry.type === "status_change" && "bg-foreground",
                  entry.type === "review_added" && "bg-amber-500"
                )}
              />
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <p className="text-sm font-semibold text-foreground">
                  {entry.title}
                </p>
                <span className="text-xs text-foreground-muted whitespace-nowrap">
                  {new Date(entry.timestamp).toLocaleString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              {entry.subtitle && (
                <p className="mt-1 text-xs leading-relaxed text-foreground-secondary whitespace-pre-wrap">
                  {entry.subtitle}
                </p>
              )}
              {entry.meta && (
                <p className="mt-1 font-mono text-[11px] text-foreground-muted">
                  {entry.meta}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
