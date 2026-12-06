import { Card, SectionHeader } from "@/components/ui";
import { UsersIcon } from "@/components/ui/Icons";

const mentorshipFormats = [
  {
    title: "Focused Sessions",
    description:
      "Interactive discussions on modern engineering, AI workflows, product thinking, and career navigation.",
  },
  {
    title: "Project Reviews",
    description:
      "Constructive feedback on architecture, code quality, user experience, and problem-solving approach.",
  },
  {
    title: "1:1 & Group Guidance",
    description:
      "Direct perspective from practicing professionals to help fellows unblock challenges and sharpen judgment.",
  },
];

// Placeholder mentor slot definitions — replace with confirmed mentor profiles when finalized.
const placeholderMentorSlots = [
  {
    slotLabel: "Placeholder · Engineering & Architecture",
    focus: "Software Systems & Product Engineering",
    note: "Mentor details will be announced prior to cohort onboarding.",
  },
  {
    slotLabel: "Placeholder · AI & Automation",
    focus: "Applied AI & Modern Workflows",
    note: "Mentor details will be announced prior to cohort onboarding.",
  },
  {
    slotLabel: "Placeholder · Product & Design",
    focus: "Product Strategy & Digital Experience",
    note: "Mentor details will be announced prior to cohort onboarding.",
  },
];

export function MentorshipSection() {
  return (
    <section
      id="mentors"
      className="border-y border-border bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <SectionHeader
              eyebrow="Mentorship"
              title="Learn Alongside Industry Professionals"
              description="Working professionals contribute to the LDIT Fellowship through guided sessions, ongoing mentoring, project reviews, and practical feedback."
            />

            <div className="space-y-4">
              {mentorshipFormats.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-foreground-secondary">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-foreground-muted">
                Mentor Lineup (Placeholder Slots)
              </p>
              <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground-muted">
                To be announced
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {placeholderMentorSlots.map((slot) => (
                <Card
                  key={slot.slotLabel}
                  className="flex flex-col gap-3 border-dashed border-border-strong bg-background sm:flex-col lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground-muted">
                      <UsersIcon size={18} />
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono text-[11px] font-medium text-accent">
                        {slot.slotLabel}
                      </p>
                      <h3 className="text-sm font-semibold text-foreground">
                        {slot.focus}
                      </h3>
                      <p className="text-xs leading-relaxed text-foreground-muted">
                        {slot.note}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
