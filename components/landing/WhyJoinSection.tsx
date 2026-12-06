import { Card, SectionHeader } from "@/components/ui";
import {
  BriefcaseIcon,
  CompassIcon,
  CpuIcon,
  LayersIcon,
  SparklesIcon,
  UsersIcon,
} from "@/components/ui/Icons";

const benefits = [
  {
    title: "Real Product Experience",
    description:
      "Contribute to live products, internal tools, and active initiatives rather than simulated classroom exercises.",
    icon: LayersIcon,
  },
  {
    title: "Industry Mentorship",
    description:
      "Learn from working professionals through interactive sessions, code and design reviews, and practical guidance.",
    icon: UsersIcon,
  },
  {
    title: "AI-Powered Development",
    description:
      "Adopt modern AI-assisted engineering, automation, and research workflows that accelerate how builders ship.",
    icon: CpuIcon,
  },
  {
    title: "Innovation & Experimentation",
    description:
      "Test ideas, prototype emerging concepts, and explore new approaches in a supportive, builder-first environment.",
    icon: SparklesIcon,
  },
  {
    title: "Collaborative Learning",
    description:
      "Work alongside peers with diverse strengths across engineering, design, data, and product thinking.",
    icon: CompassIcon,
  },
  {
    title: "Portfolio & Career Development",
    description:
      "Build demonstrable artifacts, sharpen communication skills, and strengthen your readiness for technology roles.",
    icon: BriefcaseIcon,
  },
];

export function WhyJoinSection() {
  return (
    <section className="border-y border-border bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Why Join LDIT"
          title="Built for Builders, Not Spectators"
          description="Every aspect of the fellowship is structured to help you develop practical judgment, modern technical fluency, and real-world execution habits."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                className="group flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-border"
              >
                <div>
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                    {item.description}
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
