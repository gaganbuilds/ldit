import type { Metadata } from "next";
import { ApplicationForm } from "@/components/apply/ApplicationForm";

export const metadata: Metadata = {
  title: "Apply for Fellowship",
  description:
    "Apply for the LearnDepth Innovation and Technology Fellowship (LDIT Fellowship).",
};

export default function ApplyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-10 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-mono text-xs font-medium text-accent">
          <span>LDIT</span>
          <span aria-hidden="true">&middot;</span>
          <span>LearnDepth Innovation and Technology Fellowship</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Apply for the LearnDepth Innovation and Technology Fellowship.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
          Tell us about yourself, your interests and what you would like to
          build through this fellowship.
        </p>

        <p className="text-xs leading-relaxed text-foreground-muted">
          Complete the four short sections below — Personal Information,
          Education, Skills &amp; Interests, and Motivation &amp; Availability —
          then review your responses before submitting.
        </p>
      </div>

      <ApplicationForm />
    </div>
  );
}
