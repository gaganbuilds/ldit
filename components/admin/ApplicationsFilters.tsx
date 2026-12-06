"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, Select } from "@/components/ui";
import { FELLOWSHIP_DOMAINS } from "@/lib/applications/validation";

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "" },
  { label: "New", value: "NEW" },
  { label: "Under Review", value: "UNDER_REVIEW" },
  { label: "Shortlisted", value: "SHORTLISTED" },
  { label: "Interview Scheduled", value: "INTERVIEW_SCHEDULED" },
  { label: "Selected", value: "ACCEPTED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Withdrawn", value: "WITHDRAWN" },
];

export interface ApplicationsFiltersProps {
  initialSearch: string;
  initialStatus: string;
  initialDomain: string;
  initialSort: "newest" | "oldest";
}

export function ApplicationsFilters({
  initialSearch,
  initialStatus,
  initialDomain,
  initialSort,
}: ApplicationsFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchText, setSearchText] = React.useState(initialSearch);

  function pushParams(updates: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    // Reset to page 1 whenever filters change
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `/admin/applications?${qs}` : "/admin/applications");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ search: searchText.trim() });
  }

  function handleReset() {
    setSearchText("");
    router.push("/admin/applications");
  }

  const hasFilters = Boolean(
    initialSearch || initialStatus || initialDomain || initialSort === "oldest"
  );

  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-xs">
      <form
        onSubmit={handleSearchSubmit}
        className="grid gap-3 md:grid-cols-12"
      >
        <div className="flex gap-2 md:col-span-4">
          <Input
            type="search"
            aria-label="Search applications"
            placeholder="Search name, email, or application ID..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <Button type="submit" variant="primary" className="shrink-0">
            Search
          </Button>
        </div>

        <div className="md:col-span-3">
          <Select
            aria-label="Filter by status"
            value={initialStatus}
            onChange={(e) => pushParams({ status: e.target.value })}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="md:col-span-3">
          <Select
            aria-label="Filter by preferred domain"
            value={initialDomain}
            onChange={(e) => pushParams({ domain: e.target.value })}
          >
            <option value="">All Domains</option>
            {FELLOWSHIP_DOMAINS.map((domain) => (
              <option key={domain} value={domain}>
                {domain}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex gap-2 md:col-span-2">
          <Select
            aria-label="Sort order"
            value={initialSort}
            onChange={(e) => pushParams({ sort: e.target.value })}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </Select>
        </div>
      </form>

      {hasFilters && (
        <div className="mt-3 flex justify-end border-t border-border pt-3">
          <Button variant="ghost" size="sm" onClick={handleReset}>
            Clear all filters
          </Button>
        </div>
      )}
    </div>
  );
}
