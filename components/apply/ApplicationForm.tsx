"use client";

import * as React from "react";
import {
  Button,
  Card,
  ErrorMessage,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import { ArrowRightIcon, CloseIcon } from "@/components/ui/Icons";
import {
  type ApplicationFormValues,
  FELLOWSHIP_DOMAINS,
  type FormFieldErrors,
  INITIAL_FORM_VALUES,
  START_AVAILABILITY_OPTIONS,
  STUDY_YEAR_OPTIONS,
  SUGGESTED_SKILLS,
  WEEKLY_AVAILABILITY_OPTIONS,
  validateStep,
} from "@/lib/applications/validation";
import { cn } from "@/lib/utils";
import { ApplicationProgress } from "./ApplicationProgress";
import { ApplicationReview } from "./ApplicationReview";
import { ApplicationSuccess } from "./ApplicationSuccess";

type WizardStep = 1 | 2 | 3 | 4 | 5;

interface SubmissionSuccessData {
  applicationNumber: string;
  fullName: string;
  email: string;
}

export function ApplicationForm() {
  const [step, setStep] = React.useState<WizardStep>(1);
  const [values, setValues] =
    React.useState<ApplicationFormValues>(INITIAL_FORM_VALUES);
  const [errors, setErrors] = React.useState<FormFieldErrors>({});
  const [customSkill, setCustomSkill] = React.useState("");
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [successData, setSuccessData] =
    React.useState<SubmissionSuccessData | null>(null);

  const submittingRef = React.useRef(false);

  function updateField<K extends keyof ApplicationFormValues>(
    field: K,
    value: ApplicationFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  }

  function toggleSkill(skill: string) {
    const exists = values.skills.includes(skill);
    const nextSkills = exists
      ? values.skills.filter((s) => s !== skill)
      : [...values.skills, skill];
    updateField("skills", nextSkills);
  }

  function addCustomSkill() {
    const cleaned = customSkill.trim();
    if (!cleaned) return;
    if (!values.skills.includes(cleaned)) {
      updateField("skills", [...values.skills, cleaned]);
    }
    setCustomSkill("");
  }

  function handleNext() {
    if (step === 5) return;
    const stepErrors = validateStep(step, values);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((prev) => (prev + 1) as WizardStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePrevious() {
    if (step === 1) return;
    setSubmitError(null);
    setStep((prev) => (prev - 1) as WizardStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    // Validate all steps before submitting
    for (const s of [1, 2, 3, 4] as const) {
      const stepErrors = validateStep(s, values);
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        setStep(s);
        return;
      }
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json()) as {
        applicationNumber?: string;
        fullName?: string;
        error?: string;
        fieldErrors?: FormFieldErrors;
      };

      if (!response.ok) {
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setSubmitError(
          data.error ??
            "Unable to submit your application right now. Please try again."
        );
        return;
      }

      if (!data.applicationNumber) {
        setSubmitError("Unexpected server response. Please try again.");
        return;
      }

      setSuccessData({
        applicationNumber: data.applicationNumber,
        fullName: data.fullName ?? values.full_name,
        email: values.email.trim().toLowerCase(),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "Network error while submitting your application. Please check your connection and try again."
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (successData) {
    return (
      <ApplicationSuccess
        fullName={successData.fullName}
        applicationNumber={successData.applicationNumber}
        email={successData.email}
      />
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <div className="mb-8 border-b border-border pb-6">
        <ApplicationProgress currentStep={step} />
      </div>

      {submitError && (
        <div className="mb-6">
          <ErrorMessage
            variant="banner"
            title="Submission Issue"
            message={submitError}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-foreground-muted">
                Provide your contact details so our team can reach you about
                your application.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="full_name"
                label="Full Name"
                required
                error={errors.full_name}
                className="sm:col-span-2"
              >
                <Input
                  id="full_name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={values.full_name}
                  hasError={Boolean(errors.full_name)}
                  onChange={(e) => updateField("full_name", e.target.value)}
                />
              </FormField>

              <FormField
                id="email"
                label="Email Address"
                required
                error={errors.email}
              >
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email}
                  hasError={Boolean(errors.email)}
                  onChange={(e) => updateField("email", e.target.value)}
                />
              </FormField>

              <FormField
                id="phone"
                label="Phone Number (with country code)"
                required
                error={errors.phone}
              >
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 9876543210"
                  value={values.phone}
                  hasError={Boolean(errors.phone)}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </FormField>

              <FormField
                id="city"
                label="City"
                required
                error={errors.city}
              >
                <Input
                  id="city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="e.g. Bengaluru"
                  value={values.city}
                  hasError={Boolean(errors.city)}
                  onChange={(e) => updateField("city", e.target.value)}
                />
              </FormField>

              <FormField
                id="state"
                label="State"
                required
                error={errors.state}
              >
                <Input
                  id="state"
                  name="state"
                  type="text"
                  autoComplete="address-level1"
                  placeholder="e.g. Karnataka"
                  value={values.state}
                  hasError={Boolean(errors.state)}
                  onChange={(e) => updateField("state", e.target.value)}
                />
              </FormField>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Education
              </h2>
              <p className="mt-1 text-sm text-foreground-muted">
                Share your current academic background.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="college_name"
                label="College / University Name"
                required
                error={errors.college_name}
                className="sm:col-span-2"
              >
                <Input
                  id="college_name"
                  name="college_name"
                  type="text"
                  placeholder="Enter your institution name"
                  value={values.college_name}
                  hasError={Boolean(errors.college_name)}
                  onChange={(e) => updateField("college_name", e.target.value)}
                />
              </FormField>

              <FormField
                id="degree"
                label="Degree"
                required
                error={errors.degree}
              >
                <Input
                  id="degree"
                  name="degree"
                  type="text"
                  placeholder="e.g. B.Tech, BCA, B.Sc, MCA"
                  value={values.degree}
                  hasError={Boolean(errors.degree)}
                  onChange={(e) => updateField("degree", e.target.value)}
                />
              </FormField>

              <FormField
                id="branch"
                label="Branch / Specialisation"
                required
                error={errors.branch}
              >
                <Input
                  id="branch"
                  name="branch"
                  type="text"
                  placeholder="e.g. Computer Science, AI & DS"
                  value={values.branch}
                  hasError={Boolean(errors.branch)}
                  onChange={(e) => updateField("branch", e.target.value)}
                />
              </FormField>

              <FormField
                id="current_year_of_study"
                label="Current Year of Study"
                required
                error={errors.current_year_of_study}
              >
                <Select
                  id="current_year_of_study"
                  name="current_year_of_study"
                  value={values.current_year_of_study}
                  hasError={Boolean(errors.current_year_of_study)}
                  onChange={(e) =>
                    updateField("current_year_of_study", e.target.value)
                  }
                >
                  <option value="">Select current year</option>
                  {STUDY_YEAR_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="graduation_year"
                label="Expected Graduation Year"
                required
                error={errors.graduation_year}
              >
                <Input
                  id="graduation_year"
                  name="graduation_year"
                  type="number"
                  min={1990}
                  max={2100}
                  placeholder="e.g. 2027"
                  value={values.graduation_year}
                  hasError={Boolean(errors.graduation_year)}
                  onChange={(e) =>
                    updateField("graduation_year", e.target.value)
                  }
                />
              </FormField>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Skills &amp; Interests
              </h2>
              <p className="mt-1 text-sm text-foreground-muted">
                Tell us which fellowship domains and skills align with your
                interests.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="preferred_domain"
                label="Primary Fellowship Domain"
                required
                error={errors.preferred_domain}
              >
                <Select
                  id="preferred_domain"
                  name="preferred_domain"
                  value={values.preferred_domain}
                  hasError={Boolean(errors.preferred_domain)}
                  onChange={(e) =>
                    updateField("preferred_domain", e.target.value)
                  }
                >
                  <option value="">Select primary domain</option>
                  {FELLOWSHIP_DOMAINS.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="secondary_domain"
                label="Secondary Domain (optional)"
                error={errors.secondary_domain}
              >
                <Select
                  id="secondary_domain"
                  name="secondary_domain"
                  value={values.secondary_domain}
                  hasError={Boolean(errors.secondary_domain)}
                  onChange={(e) =>
                    updateField("secondary_domain", e.target.value)
                  }
                >
                  <option value="">None / Not sure</option>
                  {FELLOWSHIP_DOMAINS.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <FormField
              id="skills"
              label="Technical Skills"
              required
              helperText="Select from common skills or add your own."
              error={errors.skills}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_SKILLS.map((skill) => {
                    const selected = values.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          selected
                            ? "border-accent bg-accent text-white"
                            : "border-border-strong bg-surface text-foreground-secondary hover:border-accent-border hover:text-foreground"
                        )}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>

                {/* Custom skill input */}
                <div className="flex gap-2">
                  <Input
                    id="skills"
                    type="text"
                    placeholder="Add another skill (e.g. FastAPI, Docker)"
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomSkill();
                      }
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={addCustomSkill}
                    className="shrink-0"
                  >
                    Add
                  </Button>
                </div>

                {/* Selected custom skills */}
                {values.skills.some(
                  (s) => !(SUGGESTED_SKILLS as readonly string[]).includes(s)
                ) && (
                  <div className="flex flex-wrap gap-2">
                    {values.skills
                      .filter(
                        (s) =>
                          !(SUGGESTED_SKILLS as readonly string[]).includes(s)
                      )
                      .map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-3 py-1 text-xs font-medium text-accent"
                        >
                          {skill}
                          <button
                            type="button"
                            aria-label={`Remove ${skill}`}
                            onClick={() => toggleSkill(skill)}
                            className="hover:text-foreground cursor-pointer"
                          >
                            <CloseIcon size={12} />
                          </button>
                        </span>
                      ))}
                  </div>
                )}
              </div>
            </FormField>

            <FormField
              id="tools_used"
              label="Tools / Technologies You Have Used (optional)"
              error={errors.tools_used}
            >
              <Input
                id="tools_used"
                name="tools_used"
                type="text"
                placeholder="e.g. Git, VS Code, Supabase, Cursor, Figma, Postman"
                value={values.tools_used}
                onChange={(e) => updateField("tools_used", e.target.value)}
              />
            </FormField>

            <FormField
              id="experience"
              label="Previous Projects or Experience (optional)"
              error={errors.experience}
            >
              <Textarea
                id="experience"
                name="experience"
                rows={3}
                placeholder="Briefly describe any projects, hackathons, open-source work, or initiatives you have built or contributed to."
                value={values.experience}
                onChange={(e) => updateField("experience", e.target.value)}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-3">
              <FormField
                id="linkedin_url"
                label="LinkedIn URL (optional)"
                error={errors.linkedin_url}
              >
                <Input
                  id="linkedin_url"
                  name="linkedin_url"
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={values.linkedin_url}
                  hasError={Boolean(errors.linkedin_url)}
                  onChange={(e) => updateField("linkedin_url", e.target.value)}
                />
              </FormField>

              <FormField
                id="github_url"
                label="GitHub URL (optional)"
                error={errors.github_url}
              >
                <Input
                  id="github_url"
                  name="github_url"
                  type="url"
                  placeholder="https://github.com/..."
                  value={values.github_url}
                  hasError={Boolean(errors.github_url)}
                  onChange={(e) => updateField("github_url", e.target.value)}
                />
              </FormField>

              <FormField
                id="portfolio_url"
                label="Portfolio URL (optional)"
                error={errors.portfolio_url}
              >
                <Input
                  id="portfolio_url"
                  name="portfolio_url"
                  type="url"
                  placeholder="https://..."
                  value={values.portfolio_url}
                  hasError={Boolean(errors.portfolio_url)}
                  onChange={(e) => updateField("portfolio_url", e.target.value)}
                />
              </FormField>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Motivation &amp; Availability
              </h2>
              <p className="mt-1 text-sm text-foreground-muted">
                Help us understand your motivation, goals, and weekly
                availability.
              </p>
            </div>

            <FormField
              id="motivation"
              label="Why do you want to join this fellowship?"
              required
              error={errors.motivation}
            >
              <Textarea
                id="motivation"
                name="motivation"
                rows={4}
                placeholder="Share what draws you to the LDIT Fellowship and what you hope to gain from the experience."
                value={values.motivation}
                hasError={Boolean(errors.motivation)}
                onChange={(e) => updateField("motivation", e.target.value)}
              />
            </FormField>

            <FormField
              id="learning_goals"
              label="What would you like to learn or build?"
              required
              error={errors.learning_goals}
            >
              <Textarea
                id="learning_goals"
                name="learning_goals"
                rows={4}
                placeholder="Describe the skills, workflows, or types of products you are excited to explore and build."
                value={values.learning_goals}
                hasError={Boolean(errors.learning_goals)}
                onChange={(e) => updateField("learning_goals", e.target.value)}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="weekly_availability"
                label="How many hours can you dedicate per week?"
                required
                error={errors.weekly_availability}
              >
                <Select
                  id="weekly_availability"
                  name="weekly_availability"
                  value={values.weekly_availability}
                  hasError={Boolean(errors.weekly_availability)}
                  onChange={(e) =>
                    updateField("weekly_availability", e.target.value)
                  }
                >
                  <option value="">Select weekly hours</option>
                  {WEEKLY_AVAILABILITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                id="availability_start"
                label="When can you start?"
                required
                error={errors.availability_start}
              >
                <Select
                  id="availability_start"
                  name="availability_start"
                  value={values.availability_start}
                  hasError={Boolean(errors.availability_start)}
                  onChange={(e) =>
                    updateField("availability_start", e.target.value)
                  }
                >
                  <option value="">Select availability</option>
                  {START_AVAILABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  id="declaration_accepted"
                  name="declaration_accepted"
                  type="checkbox"
                  checked={values.declaration_accepted}
                  onChange={(e) =>
                    updateField("declaration_accepted", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 rounded border-border-strong accent-accent cursor-pointer"
                />
                <span className="text-sm leading-relaxed text-foreground-secondary">
                  I confirm that the information provided in this application is
                  accurate and complete, and I agree to be contacted by
                  LearnDepth regarding my fellowship application.
                  <span aria-hidden="true" className="ml-1 text-danger">
                    *
                  </span>
                </span>
              </label>
              <ErrorMessage
                id="declaration_accepted-error"
                message={errors.declaration_accepted}
                variant="inline"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <ApplicationReview
            values={values}
            onEditStep={(targetStep) => {
              setSubmitError(null);
              setStep(targetStep);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {/* Navigation controls */}
        <div className="flex items-center justify-between border-t border-border pt-6">
          <div>
            {step > 1 && (
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={isSubmitting}
              >
                Previous
              </Button>
            )}
          </div>

          <div>
            {step < 5 ? (
              <Button variant="primary" onClick={handleNext}>
                {step === 4 ? "Review Application" : "Next Step"}
                <ArrowRightIcon size={16} />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </Button>
            )}
          </div>
        </div>
      </form>
    </Card>
  );
}
