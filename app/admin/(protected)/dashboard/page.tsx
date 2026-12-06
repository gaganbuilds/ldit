import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card, ErrorMessage, LoadingState } from "@/components/ui";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getDashboardStats } from "@/lib/admin/queries";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

async function DashboardContent() {
  let stats;
  try {
    stats = await getDashboardStats();
  } catch (err) {
    return (
      <ErrorMessage
        variant="banner"
        title="Unable to load dashboard metrics"
        message={
          err instanceof Error
            ? err.message
            : "Failed to fetch fellowship metrics from Supabase."
        }
      />
    );
  }

  const kpis = [
    { label: "Total Applications", value: stats.total, accent: true },
    { label: "New Applications", value: stats.newCount, accent: false },
    { label: "Under Review", value: stats.underReview, accent: false },
    { label: "Shortlisted", value: stats.shortlisted, accent: false },
    { label: "Selected", value: stats.selected, accent: true },
  ];

  const maxTrendCount = Math.max(
    ...stats.submissionTrend.map((d) => d.count),
    1
  );

  return (
    <div className="space-y-8">
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="space-y-2 p-5">
            <p className="text-xs font-medium text-foreground-muted">
              {kpi.label}
            </p>
            <p
              className={
                kpi.accent
                  ? "text-3xl font-semibold tracking-tight text-accent"
                  : "text-3xl font-semibold tracking-tight text-foreground"
              }
            >
              {kpi.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Charts / Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Submission Trend
              </h2>
              <p className="text-xs text-foreground-muted">
                Recent daily application volume
              </p>
            </div>
          </div>

          {stats.submissionTrend.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-background px-4 py-8 text-center text-sm text-foreground-muted">
              No application submissions recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.submissionTrend.map((point) => {
                const widthPct = Math.max(
                  Math.round((point.count / maxTrendCount) * 100),
                  6
                );
                return (
                  <div
                    key={point.date}
                    className="grid grid-cols-12 items-center gap-3 text-xs"
                  >
                    <span className="col-span-3 font-mono text-foreground-muted">
                      {point.label}
                    </span>
                    <div className="col-span-7 h-2.5 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="col-span-2 text-right font-mono font-semibold text-foreground">
                      {point.count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="space-y-5">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Domain Distribution
            </h2>
            <p className="text-xs text-foreground-muted">
              Applications grouped by primary fellowship domain
            </p>
          </div>

          {stats.domainDistribution.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-background px-4 py-8 text-center text-sm text-foreground-muted">
              No domain data available yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {stats.domainDistribution.map((item) => (
                <div key={item.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-foreground">
                      {item.domain}
                    </span>
                    <span className="shrink-0 font-mono text-foreground-muted">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(item.percentage, 3)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent applications */}
      <Card padded={false} className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Recent Applications
            </h2>
            <p className="text-xs text-foreground-muted">
              Latest submissions received
            </p>
          </div>
          <Link
            href="/admin/applications"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
          >
            View all applications
            <ArrowRightIcon size={14} />
          </Link>
        </div>

        {stats.recentApplications.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-foreground-muted">
            No applications have been submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/70 text-xs font-semibold text-foreground-muted">
                <tr>
                  <th className="px-6 py-3">Application ID</th>
                  <th className="px-6 py-3">Applicant</th>
                  <th className="px-6 py-3">Preferred Domain</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Submitted</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.recentApplications.map((app) => (
                  <tr
                    key={app.id}
                    className="transition-colors hover:bg-surface-muted/40"
                  >
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-foreground">
                      {app.application_number}
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-foreground">
                        {app.full_name}
                      </p>
                      <p className="text-xs text-foreground-muted">
                        {app.email}
                      </p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-foreground-secondary">
                      {app.preferred_domain}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-6 py-3.5 text-xs text-foreground-muted whitespace-nowrap">
                      {new Date(app.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        href={`/admin/applications/${app.id}`}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-foreground-muted">
            Overview of LDIT Fellowship applications and cohort metrics.
          </p>
        </div>
        <Link
          href="/admin/applications"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-accent-hover"
        >
          View All Applications
          <ArrowRightIcon size={14} />
        </Link>
      </div>

      <Suspense
        fallback={
          <LoadingState variant="card" label="Loading fellowship metrics..." />
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
