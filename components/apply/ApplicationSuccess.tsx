import Link from "next/link";
import { Card } from "@/components/ui";
import { ArrowRightIcon, CheckCircleIcon } from "@/components/ui/Icons";

export interface ApplicationSuccessProps {
  fullName: string;
  applicationNumber: string;
  email: string;
}

export function ApplicationSuccess({
  fullName,
  applicationNumber,
  email,
}: ApplicationSuccessProps) {
  return (
    <Card className="mx-auto max-w-2xl space-y-6 p-8 sm:p-10">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent">
        <CheckCircleIcon size={24} />
      </div>

      <div className="space-y-2">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
          Application Received
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Your application has been submitted successfully!
        </h2>
      </div>

      <div className="grid gap-4 rounded-xl border border-border bg-background p-5 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium text-foreground-muted">
            Applicant Name
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {fullName}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-foreground-muted">
            Application Number
          </p>
          <p className="mt-1 font-mono text-base font-semibold text-accent">
            {applicationNumber}
          </p>
        </div>
      </div>

      <div className="space-y-3 text-sm leading-relaxed text-foreground-secondary">
        <p>
          The LearnDepth team will review your application and evaluate your
          background, interests, and goals.
        </p>
        <p>
          Further communication regarding your application status and next steps
          will happen through your registered email address (
          <span className="font-medium text-foreground">{email}</span>).
        </p>
      </div>

      <div className="border-t border-border pt-6">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Back to Homepage
          <ArrowRightIcon size={16} />
        </Link>
      </div>
    </Card>
  );
}
