"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  ErrorMessage,
  FormField,
  Select,
  Textarea,
} from "@/components/ui";
import type { ReviewWithAuthor } from "@/lib/admin/queries";

export interface InternalReviewsCardProps {
  applicationId: string;
  reviews: ReviewWithAuthor[];
}

export function InternalReviewsCard({
  applicationId,
  reviews,
}: InternalReviewsCardProps) {
  const router = useRouter();
  const [rating, setRating] = React.useState("5");
  const [notes, setNotes] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    if (!notes.trim()) {
      setError("Please enter internal review notes.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/admin/applications/${applicationId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: Number(rating),
          notes: notes.trim(),
        }),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Failed to save review.");
        return;
      }

      setNotes("");
      setRating("5");
      setSuccess("Internal review added.");
      router.refresh();
    } catch {
      setError("Network error while saving review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="space-y-6">
      <div className="border-b border-border pb-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Internal Reviews
          </h3>
          <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] text-foreground-muted">
            Admin Only
          </span>
        </div>
        <p className="mt-0.5 text-xs text-foreground-muted">
          Internal evaluations and notes. Never visible to applicants.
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-4">
          <FormField id="review-rating" label="Rating (1–5)" required>
            <Select
              id="review-rating"
              value={rating}
              disabled={isSubmitting}
              onChange={(e) => setRating(e.target.value)}
            >
              <option value="5">5 — Strong Fit</option>
              <option value="4">4 — Good Fit</option>
              <option value="3">3 — Moderate</option>
              <option value="2">2 — Below Bar</option>
              <option value="1">1 — Not Recommended</option>
            </Select>
          </FormField>

          <FormField
            id="review-notes"
            label="Internal Review Notes"
            required
            className="sm:col-span-3"
          >
            <Textarea
              id="review-notes"
              rows={3}
              placeholder="Add strengths, observations, or follow-up questions..."
              value={notes}
              disabled={isSubmitting}
              onChange={(e) => {
                setNotes(e.target.value);
                if (error) setError(null);
              }}
            />
          </FormField>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving Review..." : "Add Review"}
          </Button>
        </div>
      </form>

      {/* Previous reviews */}
      <div className="space-y-3 border-t border-border pt-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
          Submitted Reviews ({reviews.length})
        </h4>

        {reviews.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-background px-4 py-6 text-center text-xs text-foreground-muted">
            No internal reviews have been added yet.
          </p>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-xl border border-border bg-background p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {review.reviewer_name}
                    </span>
                    {review.reviewer_role && (
                      <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground-muted">
                        {review.reviewer_role}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 font-mono text-xs font-semibold text-accent">
                      {review.rating} / 5
                    </span>
                    <span className="text-xs text-foreground-muted">
                      {new Date(review.created_at).toLocaleString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
                {review.notes && (
                  <p className="text-sm leading-relaxed text-foreground-secondary whitespace-pre-wrap">
                    {review.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
