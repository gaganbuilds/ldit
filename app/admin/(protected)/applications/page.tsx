import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationsFilters } from "@/components/admin/ApplicationsFilters";
import { ApplicationsTableClient } from "@/components/admin/ApplicationsTableClient";
import { Card, ErrorMessage, LoadingState } from "@/components/ui";
import { getApplicationsList } from "@/lib/admin/queries";
import type { ApplicationStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Applications",
};

interface SearchParams {
  search?: string;
  status?: string;
  domain?: string;
  sort?: string;
  page?: string;
}

function buildPageHref(params: SearchParams, targetPage: number): string {
  const next = new URLSearchParams();
  if (params.search) next.set("search", params.search);
  if (params.status) next.set("status", params.status);
  if (params.domain) next.set("domain", params.domain);
  if (params.sort) next.set("sort", params.sort);
  if (targetPage > 1) next.set("page", String(targetPage));
  const qs = next.toString();
  return qs ? `/admin/applications?${qs}` : "/admin/applications";
}

function buildExportHref(params: SearchParams): string {
  const next = new URLSearchParams();
  if (params.search) next.set("search", params.search);
  if (params.status) next.set("status", params.status);
  if (params.domain) next.set("domain", params.domain);
  if (params.sort) next.set("sort", params.sort);
  const qs = next.toString();
  return qs
    ? `/api/admin/applications/export?${qs}`
    : "/api/admin/applications/export";
}

async function ApplicationsTableContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const search = params.search ?? "";
  const status = (params.status ?? "") as ApplicationStatus | "";
  const domain = params.domain ?? "";
  const sort = params.sort === "oldest" ? "oldest" : "newest";
  const page = Math.max(Number(params.page ?? "1") || 1, 1);

  let result;
  try {
    result = await getApplicationsList({
      search,
      status,
      domain,
      sort,
      page,
      pageSize: 10,
    });
  } catch (err) {
    return (
      <ErrorMessage
        variant="banner"
        title="Unable to load applications"
        message={
          err instanceof Error
            ? err.message
            : "Failed to fetch applications from Supabase."
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Applications
          </h1>
          <p className="text-sm text-foreground-muted">
            Search, filter, bulk-update, and inspect submitted LDIT Fellowship
            applications.
          </p>
        </div>

        <a
          href={buildExportHref(params)}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
        >
          Export CSV
        </a>
      </div>

      <ApplicationsFilters
        initialSearch={search}
        initialStatus={status}
        initialDomain={domain}
        initialSort={sort}
      />

      <Card padded={false} className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-6 py-3.5 text-xs text-foreground-muted">
          <span>
            Showing{" "}
            <strong className="font-semibold text-foreground">
              {result.items.length}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold text-foreground">
              {result.totalCount}
            </strong>{" "}
            applications
          </span>
          <span className="font-mono">
            Page {result.page} of {result.totalPages}
          </span>
        </div>

        {result.items.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-foreground">
              No matching applications found
            </p>
            <p className="mt-1 text-xs text-foreground-muted">
              Try adjusting your search query or filters.
            </p>
          </div>
        ) : (
          <ApplicationsTableClient items={result.items} />
        )}

        {/* Pagination */}
        {result.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-6 py-3.5">
            {result.page > 1 ? (
              <Link
                href={buildPageHref(params, result.page - 1)}
                className="inline-flex h-8 items-center rounded-md border border-border-strong bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                &larr; Previous
              </Link>
            ) : (
              <span className="inline-flex h-8 items-center rounded-md border border-border bg-surface-muted px-3 text-xs font-medium text-foreground-muted opacity-50">
                &larr; Previous
              </span>
            )}

            {result.page < result.totalPages ? (
              <Link
                href={buildPageHref(params, result.page + 1)}
                className="inline-flex h-8 items-center rounded-md border border-border-strong bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                Next &rarr;
              </Link>
            ) : (
              <span className="inline-flex h-8 items-center rounded-md border border-border bg-surface-muted px-3 text-xs font-medium text-foreground-muted opacity-50">
                Next &rarr;
              </span>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Suspense
        fallback={
          <LoadingState variant="card" label="Loading applications..." />
        }
      >
        <ApplicationsTableContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
