import { Card, SectionHeader } from "@/components/ui";
import { CheckCircleIcon } from "@/components/ui/Icons";

const interestAreas = [
  "Technology & modern software",
  "AI and automation",
  "Product development",
  "Research and innovation",
  "Building practical solutions",
];

const qualities = [
  {
    title: "Curiosity",
    description:
      "A genuine desire to explore how things work and ask thoughtful questions.",
  },
  {
    title: "Consistency",
    description:
      "Steady follow-through on commitments, sprints, and collaborative work.",
  },
  {
    title: "Willingness to Learn",
    description:
      "Openness to feedback, new tools, and unfamiliar problem spaces.",
  },
  {
    title: "Ownership",
    description:
      "Taking responsibility for outcomes rather than waiting for step-by-step instructions.",
  },
];

export function EligibilitySection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-6">
            <SectionHeader
              eyebrow="Who Can Apply?"
              title="Open to Motivated Students & Aspiring Innovators"
              description="We welcome applicants who are eager to learn by building and want to engage seriously with real-world technology work."
            />

            <Card className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">
                Areas of Interest
              </h3>
              <ul className="space-y-2.5">
                {interestAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2.5">
                    <CheckCircleIcon
                      size={16}
                      className="shrink-0 text-accent"
                    />
                    <span className="text-sm text-foreground-secondary">
                      {area}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="lg:col-span-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {qualities.map((quality) => (
                <Card key={quality.title} className="space-y-2">
                  <span className="inline-block h-1.5 w-6 rounded-full bg-accent" />
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {quality.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground-secondary">
                    {quality.description}
                  </p>
                </Card>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-foreground-muted">
              Selection focuses on your mindset, initiative, and readiness to
              contribute rather than rigid academic filters.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
