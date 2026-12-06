import { Card, SectionHeader } from "@/components/ui";
import {
  CpuIcon,
  LayoutIcon,
  LightbulbIcon,
  TerminalIcon,
  WorkflowIcon,
} from "@/components/ui/Icons";

const projectAreas = [
  {
    title: "LearnDepth's Internal Products",
    tag: "Core Platforms",
    description:
      "Contribute to active internal tools and platform initiatives that support LearnDepth's operations and community.",
    icon: TerminalIcon,
    previewLines: ["Product backlog & feature specs", "Collaborative sprint delivery"],
  },
  {
    title: "AI-Powered Applications",
    tag: "Applied AI",
    description:
      "Prototype and refine applications that integrate modern language models, retrieval workflows, and intelligent assistants.",
    icon: CpuIcon,
    previewLines: ["Model integration & evaluation", "Human-in-the-loop UX"],
  },
  {
    title: "Automation Workflows",
    tag: "Operations & Systems",
    description:
      "Design reliable automations that eliminate repetitive manual tasks across content, data, and engineering pipelines.",
    icon: WorkflowIcon,
    previewLines: ["Event triggers & API bridges", "Structured data pipelines"],
  },
  {
    title: "Web Platforms & Digital Tools",
    tag: "Web Engineering",
    description:
      "Build responsive web interfaces, dashboards, and accessible digital experiences using modern web standards.",
    icon: LayoutIcon,
    previewLines: ["Component architecture", "Responsive UI & accessibility"],
  },
  {
    title: "Research & Innovation Initiatives",
    tag: "R&D",
    description:
      "Explore new technologies, conduct structured technical research, and document actionable prototypes for future products.",
    icon: LightbulbIcon,
    previewLines: ["Technical feasibility studies", "Proof-of-concept demos"],
  },
];

export function ProjectsSection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="What Will You Work On?"
          title="Meaningful Work Across Active Initiatives"
          description="Depending on cohort priorities and your focus area, you may contribute to one or more of the following product and innovation tracks."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projectAreas.map((area) => {
            const Icon = area.icon;
            return (
              <Card
                key={area.title}
                className="flex flex-col justify-between gap-6 transition-colors hover:border-accent-border"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
                      <Icon size={20} />
                    </span>
                    <span className="rounded-md border border-border bg-surface-muted px-2.5 py-1 font-mono text-[11px] font-medium text-foreground-muted">
                      {area.tag}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {area.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-foreground-secondary">
                      {area.description}
                    </p>
                  </div>
                </div>

                {/* Illustrative workflow visual */}
                <div className="rounded-lg border border-border bg-background p-3.5">
                  <div className="space-y-2">
                    {area.previewLines.map((line) => (
                      <div
                        key={line}
                        className="flex items-center gap-2 font-mono text-[11px] text-foreground-muted"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
