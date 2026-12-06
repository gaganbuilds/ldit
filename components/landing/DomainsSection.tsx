import { Card, SectionHeader } from "@/components/ui";
import {
  CloudIcon,
  CodeIcon,
  CpuIcon,
  DatabaseIcon,
  LayoutIcon,
  LightbulbIcon,
} from "@/components/ui/Icons";

const domains = [
  {
    title: "Artificial Intelligence & Automation",
    description:
      "Explore practical AI applications, prompt and agent workflows, and intelligent process automation.",
    icon: CpuIcon,
  },
  {
    title: "Software & Product Development",
    description:
      "Build full-stack web features, internal utilities, and reliable software components in team environments.",
    icon: CodeIcon,
  },
  {
    title: "Data & Research",
    description:
      "Investigate emerging technologies, structure insights, and support evidence-driven product decisions.",
    icon: DatabaseIcon,
  },
  {
    title: "UI/UX & Digital Experience",
    description:
      "Shape clear user journeys, responsive interfaces, and thoughtful product usability.",
    icon: LayoutIcon,
  },
  {
    title: "Cloud & Technology",
    description:
      "Understand modern deployment environments, APIs, and scalable technology foundations.",
    icon: CloudIcon,
  },
  {
    title: "Innovation & Business Development",
    description:
      "Connect technical ideas with real user needs, product strategy, and market validation.",
    icon: LightbulbIcon,
  },
];

export function DomainsSection() {
  return (
    <section
      id="domains"
      className="border-y border-border bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Fellowship Domains"
          title="Explore Across Modern Technology Disciplines"
          description="Fellows gain exposure to how multiple domains intersect in real product teams, then focus their contributions where their interests and strengths align."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {domains.map((domain) => {
            const Icon = domain.icon;
            return (
              <Card
                key={domain.title}
                className="flex flex-col gap-4 transition-colors hover:border-accent-border"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-muted text-accent">
                  <Icon size={20} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {domain.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-foreground-secondary">
                    {domain.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
