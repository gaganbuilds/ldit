import { Button } from "@/components/ui";
import type { ApplicationFormValues } from "@/lib/applications/validation";

export interface ApplicationReviewProps {
  values: ApplicationFormValues;
  onEditStep: (step: 1 | 2 | 3 | 4) => void;
}

function ReviewRow({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-3 sm:gap-4">
      <dt className="text-xs font-medium text-foreground-muted">{label}</dt>
      <dd className="text-sm text-foreground sm:col-span-2 break-words whitespace-pre-wrap">
        {value && value.trim() ? value : "—"}
      </dd>
    </div>
  );
}

export function ApplicationReview({
  values,
  onEditStep,
}: ApplicationReviewProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-accent-border bg-accent-soft/60 px-4 py-3 text-xs leading-relaxed text-foreground-secondary">
        Please review all details carefully before submitting. Once submitted,
        your application will be assigned a unique LDIT reference number.
      </div>

      {/* Step 1 */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-semibold text-foreground">
            01 · Personal Information
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditStep(1)}
          >
            Edit
          </Button>
        </div>
        <dl className="divide-y divide-border">
          <ReviewRow label="Full Name" value={values.full_name} />
          <ReviewRow label="Email Address" value={values.email} />
          <ReviewRow label="Phone Number" value={values.phone} />
          <ReviewRow label="Location" value={`${values.city}, ${values.state}`} />
        </dl>
      </div>

      {/* Step 2 */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-semibold text-foreground">
            02 · Education
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditStep(2)}
          >
            Edit
          </Button>
        </div>
        <dl className="divide-y divide-border">
          <ReviewRow label="College / University" value={values.college_name} />
          <ReviewRow label="Degree" value={values.degree} />
          <ReviewRow label="Branch / Specialisation" value={values.branch} />
          <ReviewRow
            label="Current Year of Study"
            value={values.current_year_of_study}
          />
          <ReviewRow
            label="Expected Graduation Year"
            value={values.graduation_year}
          />
        </dl>
      </div>

      {/* Step 3 */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-semibold text-foreground">
            03 · Skills &amp; Interests
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditStep(3)}
          >
            Edit
          </Button>
        </div>
        <dl className="divide-y divide-border">
          <ReviewRow label="Primary Domain" value={values.preferred_domain} />
          <ReviewRow
            label="Secondary Domain"
            value={values.secondary_domain}
          />
          <ReviewRow
            label="Technical Skills"
            value={values.skills.join(", ")}
          />
          <ReviewRow label="Tools & Technologies" value={values.tools_used} />
          <ReviewRow
            label="Previous Projects / Experience"
            value={values.experience}
          />
          <ReviewRow label="LinkedIn" value={values.linkedin_url} />
          <ReviewRow label="GitHub" value={values.github_url} />
          <ReviewRow label="Portfolio" value={values.portfolio_url} />
        </dl>
      </div>

      {/* Step 4 */}
      <div className="rounded-xl border border-border bg-background p-5">
        <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-semibold text-foreground">
            04 · Motivation &amp; Availability
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditStep(4)}
          >
            Edit
          </Button>
        </div>
        <dl className="divide-y divide-border">
          <ReviewRow
            label="Why Join LDIT Fellowship"
            value={values.motivation}
          />
          <ReviewRow
            label="What to Learn or Build"
            value={values.learning_goals}
          />
          <ReviewRow
            label="Weekly Availability"
            value={
              values.weekly_availability
                ? `${values.weekly_availability} hours / week`
                : ""
            }
          />
          <ReviewRow
            label="Start Availability"
            value={values.availability_start}
          />
          <ReviewRow
            label="Declaration"
            value={
              values.declaration_accepted
                ? "Confirmed accuracy and contact consent"
                : "Not confirmed"
            }
          />
        </dl>
      </div>
    </div>
  );
}
