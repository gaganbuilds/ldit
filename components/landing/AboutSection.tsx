import { Card, SectionHeader } from "@/components/ui";
import { CheckCircleIcon } from "@/components/ui/Icons";

const fellowshipPillars = [
  "Explore multiple technology domains across software, AI, design, and research.",
  "Learn modern AI-powered development workflows used in contemporary product teams.",
  "Work on real LearnDepth products and internal innovation initiatives.",
  "Collaborate directly with industry mentors and fellow builders.",
  "Gain hands-on experience in product development and engineering practices.",
  "Present completed work and demonstrate tangible contributions.",
];

export function AboutSection() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-6">
            <SectionHeader
              eyebrow="About the Fellowship"
              title="A Different Way to Experience Technology"
              description="LDIT Fellowship is a structured innovation and technology fellowship designed to bridge the gap between academic learning and how modern technology products are actually built."
            />

            <p className="text-sm leading-relaxed text-foreground-secondary sm:text-base">
              Unlike a conventional classroom training programme focused on
              repetitive syllabus modules and isolated exercises, the fellowship
              places participants inside a collaborative product-building
              environment. Fellows learn by exploring, shipping, iterating, and
              receiving direct feedback from practicing professionals.
            </p>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <Card className="space-y-5">
              <h3 className="text-base font-semibold text-foreground">
                What Selected Fellows Do
              </h3>
              <ul className="space-y-3.5">
                {fellowshipPillars.map((pillar) => (
                  <li key={pillar} className="flex items-start gap-3">
                    <CheckCircleIcon
                      size={18}
                      className="mt-0.5 shrink-0 text-accent"
                    />
                    <span className="text-sm leading-relaxed text-foreground-secondary">
                      {pillar}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface-muted p-5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-foreground-muted">
                  Conventional Training
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                  Fixed lecture slides, passive note-taking, and toy
                  assignments disconnected from real users.
                </p>
              </div>
              <div className="rounded-xl border border-accent-border bg-accent-soft p-5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
                  LDIT Fellowship
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  Active exploration, AI-accelerated building, product
                  integration, and mentor-reviewed outcomes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
