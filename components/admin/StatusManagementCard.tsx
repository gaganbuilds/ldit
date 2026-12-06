"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  ErrorMessage,
  FormField,
  Input,
  Select,
} from "@/components/ui";
import { APPLICATION_STATUS_OPTIONS } from "@/lib/admin/constants";
import type { ApplicationStatus } from "@/types/database";

export interface StatusManagementCardProps {
  applicationId: string;
  currentStatus: ApplicationStatus;
}

export function StatusManagementCard({
  applicationId,
  currentStatus,
}: StatusManagementCardProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState<ApplicationStatus>(currentStatus);
  const [remarks, setRemarks] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving || status === currentStatus) return;

    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/admin/applications/${applicationId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          remarks: remarks.trim() || undefined,
        }),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Failed to update status.");
        return;
      }

      setRemarks("");
      setSuccess("Application status updated and recorded in timeline.");
      router.refresh();
    } catch {
      setError("Network error while updating status. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="space-y-4">
      <div className="border-b border-border pb-3">
        <h3 className="text-sm font-semibold text-foreground">
          Status Management
        </h3>
        <p className="mt-0.5 text-xs text-foreground-muted">
          Update the application stage. All changes are logged to the audit
          timeline.
        </p>
      </div>

      {error && <ErrorMessage variant="banner" message={error} />}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-accent-border bg-accent-soft px-4 py-2.5 text-xs font-medium text-accent"
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-12 sm:items-end">
        <FormField
          id="application-status"
          label="Application Status"
          className="sm:col-span-4"
        >
          <Select
            id="application-status"
            value={status}
            disabled={isSaving}
            onChange={(e) => {
              setStatus(e.target.value as ApplicationStatus);
              setSuccess(null);
              setError(null);
            }}
          >
            {APPLICATION_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          id="status-remarks"
          label="Remarks (optional)"
          className="sm:col-span-5"
        >
          <Input
            id="status-remarks"
            type="text"
            placeholder="Reason or note for this status change"
            value={remarks}
            disabled={isSaving}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </FormField>

        <div className="sm:col-span-3">
          <Button
            type="submit"
            variant="primary"
            isLoading={isSaving}
            disabled={isSaving || status === currentStatus}
            className="w-full"
          >
            {isSaving ? "Saving..." : "Save Status"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
