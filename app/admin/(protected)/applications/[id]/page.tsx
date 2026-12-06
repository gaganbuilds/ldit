import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationTimelineCard } from "@/components/admin/ApplicationTimelineCard";
import { InternalReviewsCard } from "@/components/admin/InternalReviewsCard";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatusManagementCard } from "@/components/admin/StatusManagementCard";
import { Card, ErrorMessage, LoadingState } from "@/components/ui";
import { getApplicationDetailData } from "@/lib/admin/queries";

export const metadata: Metadata = {
  title: "Application Details",
};

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-xs font-medium text-foreground-muted">{label}</dt>
      <dd className="text-sm text-foreground sm:col-span-2 break-words">
        {value ?? "—"}
      </dd>
    </div>
  );
}

function ExternalLinkOrDash({ url }: { url: string | null }) {
  if (!url) return <span>—</span>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-accent underline decoration-accent-border underline-offset-4 hover:text-accent-hover break-all"
    >
      {url}
    </a>
  );
}

async function ApplicationDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let detailData;
  try {
    detailData = await getApplicationDetailData(id);
  } catch (err) {
    return (
      <ErrorMessage
        variant="banner"
        title="Unable to load application"
        message={
          err instanceof Error
            ? err.message
            : "Failed to load application details."
        }
      />
    );
  }

  if (!detailData) {
    return (
      <Card className="space-y-4 p-8 text-center">
        <h2 className="text-lg font-semibold text-foreground">
          Application not found
        </h2>
        <p className="text-sm text-foreground-muted">
          The requested application record does not exist or could not be found.
        </p>
        <div>
          <Link
            href="/admin/applications"
            className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-foreground hover:bg-surface-muted"
          >
            &larr; Back to Applications
          </Link>
        </div>
      </Card>
    );
  }

  const { application, reviews, timeline } = detailData;

  const submittedAt = new Date(application.created_at).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-6">
      {/* Header summary card */}
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-semibold text-accent">
              {application.application_number}
            </span>
            <StatusBadge status={application.status} />
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {application.full_name}
          </h2>
          <p className="text-xs text-foreground-muted">
            Submitted on {submittedAt}
          </p>
        </div>

        <Link
          href="/admin/applications"
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted"
        >
          &larr; Back to Applications
        </Link>
      </Card>

      {/* 1. Applicant Information & 2. Education */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-2">
          <h3 className="border-b border-border pb-3 text-sm font-semibold text-foreground">
            1. Applicant Information
          </h3>
          <dl className="divide-y divide-border">
            <DetailRow label="Full Name" value={application.full_name} />
            <DetailRow label="Email" value={application.email} />
            <DetailRow label="Phone" value={application.phone} />
            <DetailRow label="City" value={application.city} />
            <DetailRow label="State" value={application.state} />
          </dl>
        </Card>

        <Card className="space-y-2">
          <h3 className="border-b border-border pb-3 text-sm font-semibold text-foreground">
            2. Education
          </h3>
          <dl className="divide-y divide-border">
            <DetailRow
              label="College / University"
              value={application.college_name}
            />
            <DetailRow label="Degree" value={application.degree} />
            <DetailRow
              label="Branch / Specialisation"
              value={application.branch}
            />
            <DetailRow
              label="Current Year of Study"
              value={application.current_year_of_study || "—"}
            />
            <DetailRow
              label="Expected Graduation Year"
              value={String(application.graduation_year)}
            />
          </dl>
        </Card>
      </div>

      {/* 3. Skills & Interests */}
      <Card className="space-y-2">
        <h3 className="border-b border-border pb-3 text-sm font-semibold text-foreground">
          3. Skills &amp; Interests
        </h3>
        <dl className="divide-y divide-border">
          <DetailRow
            label="Preferred Domain"
            value={application.preferred_domain}
          />
          <DetailRow
            label="Secondary Domain"
            value={application.secondary_domain || "—"}
          />
          <DetailRow
            label="Technical Skills"
            value={
              application.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {application.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                "—"
              )
            }
          />
          <DetailRow
            label="Tools & Technologies"
            value={application.tools_used || "—"}
          />
          <DetailRow
            label="Previous Experience"
            value={
              <span className="whitespace-pre-wrap">
                {application.experience || "—"}
              </span>
            }
          />
          <DetailRow
            label="LinkedIn"
            value={<ExternalLinkOrDash url={application.linkedin_url} />}
          />
          <DetailRow
            label="GitHub"
            value={<ExternalLinkOrDash url={application.github_url} />}
          />
          <DetailRow
            label="Portfolio"
            value={<ExternalLinkOrDash url={application.portfolio_url} />}
          />
        </dl>
      </Card>

      {/* 4. Motivation & Availability */}
      <Card className="space-y-2">
        <h3 className="border-b border-border pb-3 text-sm font-semibold text-foreground">
          4. Motivation &amp; Availability
        </h3>
        <dl className="divide-y divide-border">
          <DetailRow
            label="Why Join LDIT Fellowship"
            value={
              <span className="whitespace-pre-wrap">
                {application.motivation}
              </span>
            }
          />
          <DetailRow
            label="Learning & Building Goals"
            value={
              <span className="whitespace-pre-wrap">
                {application.learning_goals || "—"}
              </span>
            }
          />
          <DetailRow
            label="Weekly Availability"
            value={`${application.weekly_availability} hours / week`}
          />
          <DetailRow
            label="Availability Start"
            value={application.availability_start || "—"}
          />
          <DetailRow
            label="Declaration Status"
            value={
              application.declaration_accepted
                ? "Confirmed accuracy & contact consent"
                : "Not confirmed"
            }
          />
        </dl>
      </Card>

      {/* 5. Status Management */}
      <StatusManagementCard
        applicationId={application.id}
        currentStatus={application.status}
      />

      {/* 6. Internal Reviews */}
      <InternalReviewsCard applicationId={application.id} reviews={reviews} />

      {/* 7. Application Timeline */}
      <ApplicationTimelineCard timeline={timeline} />
    </div>
  );
}

export default function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Application Review &amp; Details
        </h1>
        <p className="text-sm text-foreground-muted">
          Inspect applicant submission, manage status, add internal reviews, and
          view activity timeline.
        </p>
      </div>

      <Suspense
        fallback={
          <LoadingState
            variant="card"
            label="Loading application details..."
          />
        }
      >
        <ApplicationDetailContent params={params} />
      </Suspense>
    </div>
  );
}
