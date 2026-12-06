"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button, ErrorMessage, Input, Select } from "@/components/ui";
import { APPLICATION_STATUS_OPTIONS } from "@/lib/admin/constants";
import type { ApplicationsListResult } from "@/lib/admin/queries";
import type { ApplicationStatus } from "@/types/database";

export interface ApplicationsTableClientProps {
  items: ApplicationsListResult["items"];
}

export function ApplicationsTableClient({
  items,
}: ApplicationsTableClientProps) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [bulkStatus, setBulkStatus] =
    React.useState<ApplicationStatus>("UNDER_REVIEW");
  const [bulkRemarks, setBulkRemarks] = React.useState("");
  const [confirming, setConfirming] = React.useState(false);
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  // Filter selection to IDs present in current page items
  const visibleSelectedIds = React.useMemo(
    () => selectedIds.filter((id) => items.some((item) => item.id === id)),
    [selectedIds, items]
  );

  const allOnPageSelected =
    items.length > 0 &&
    items.every((item) => visibleSelectedIds.includes(item.id));

  function toggleSelectAll() {
    if (allOnPageSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((item) => item.id));
    }
    setConfirming(false);
    setError(null);
    setFeedback(null);
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setConfirming(false);
    setError(null);
    setFeedback(null);
  }

  async function handleBulkUpdate() {
    if (isUpdating || visibleSelectedIds.length === 0) return;

    setIsUpdating(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/applications/bulk-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids: visibleSelectedIds,
          status: bulkStatus,
          remarks: bulkRemarks.trim() || undefined,
        }),
      });

      const data = (await res.json()) as {
        updatedCount?: number;
        skippedCount?: number;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Bulk status update failed.");
        return;
      }

      setSelectedIds([]);
      setBulkRemarks("");
      setConfirming(false);
      setFeedback(
        `Updated ${data.updatedCount ?? 0} application(s)${
          data.skippedCount ? ` (${data.skippedCount} already in status)` : ""
        }.`
      );
      router.refresh();
    } catch {
      setError("Network error during bulk update. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div>
      {error && (
        <div className="border-b border-border px-6 py-3">
          <ErrorMessage variant="banner" message={error} />
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="border-b border-border bg-accent-soft px-6 py-3 text-xs font-medium text-accent"
        >
          {feedback}
        </div>
      )}

      {visibleSelectedIds.length > 0 && (
        <div className="border-b border-accent-border bg-accent-soft/60 px-6 py-3.5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-xs font-semibold text-accent">
              {visibleSelectedIds.length} application
              {visibleSelectedIds.length === 1 ? "" : "s"} selected
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-44">
                <Select
                  aria-label="Bulk status"
                  value={bulkStatus}
                  disabled={isUpdating}
                  onChange={(e) => {
                    setBulkStatus(e.target.value as ApplicationStatus);
                    setConfirming(false);
                  }}
                >
                  {APPLICATION_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="w-56">
                <Input
                  type="text"
                  aria-label="Bulk update remarks"
                  placeholder="Optional remarks..."
                  value={bulkRemarks}
                  disabled={isUpdating}
                  onChange={(e) => setBulkRemarks(e.target.value)}
                />
              </div>

              {!confirming ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setConfirming(true)}
                  disabled={isUpdating}
                >
                  Update Selected
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    isLoading={isUpdating}
                    disabled={isUpdating}
                    onClick={handleBulkUpdate}
                  >
                    {isUpdating
                      ? "Updating..."
                      : `Confirm (${visibleSelectedIds.length})`}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isUpdating}
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted/70 text-xs font-semibold text-foreground-muted">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all applications on this page"
                  checked={allOnPageSelected}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-border-strong accent-accent cursor-pointer"
                />
              </th>
              <th className="px-4 py-3">Application ID</th>
              <th className="px-4 py-3">Applicant Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">College</th>
              <th className="px-4 py-3">Preferred Domain</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted Date</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((app) => {
              const checked = visibleSelectedIds.includes(app.id);
              return (
                <tr
                  key={app.id}
                  className="transition-colors hover:bg-surface-muted/40"
                >
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      aria-label={`Select ${app.application_number}`}
                      checked={checked}
                      onChange={() => toggleOne(app.id)}
                      className="h-4 w-4 rounded border-border-strong accent-accent cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-medium text-foreground whitespace-nowrap">
                    {app.application_number}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-foreground whitespace-nowrap">
                    {app.full_name}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-foreground-secondary">
                    {app.email}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-foreground-secondary max-w-[180px] truncate">
                    {app.college_name}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-foreground-secondary whitespace-nowrap">
                    {app.preferred_domain}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-foreground-muted whitespace-nowrap">
                    {new Date(app.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <Link
                      href={`/admin/applications/${app.id}`}
                      className="inline-flex h-8 items-center rounded-md border border-border-strong bg-surface px-3 text-xs font-semibold text-foreground transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
