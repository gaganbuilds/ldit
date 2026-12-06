"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface JourneyStage {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

const stages: JourneyStage[] = [
  {
    number: "01",
    title: "Foundation",
    description:
      "Explore technology domains, AI tools, productivity and professional workflows.",
    image: "/images/journey/stage-01.jpg",
    alt: "Editorial halftone illustration of students exploring AI tools and modern workflows at a desk",
  },
  {
    number: "02",
    title: "Exploration",
    description:
      "Discover interests, select areas and work on practical assignments.",
    image: "/images/journey/stage-02.jpg",
    alt: "Editorial halftone illustration of a technologist sketching diagrams and working on practical assignments",
  },
  {
    number: "03",
    title: "Product Integration",
    description:
      "Collaborate with teams and contribute to real products, features and initiatives.",
    image: "/images/journey/stage-03.jpg",
    alt: "Editorial halftone illustration of builders collaborating around laptops on a real product",
  },
  {
    number: "04",
    title: "Showcase",
    description:
      "Present completed work, demonstrate contributions and receive recognition.",
    image: "/images/journey/stage-04.jpg",
    alt: "Editorial halftone illustration of an innovator presenting completed work on a display screen",
  },
];

export function JourneySection() {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const visibilityRef = React.useRef<number[]>(stages.map(() => 0));

  React.useEffect(() => {
    const elements = cardRefs.current.filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const indexAttr = entry.target.getAttribute("data-stage-index");
          if (indexAttr === null) continue;
          const idx = Number(indexAttr);
          if (!Number.isNaN(idx)) {
            visibilityRef.current[idx] = entry.isIntersecting
              ? entry.intersectionRatio
              : 0;
          }
        }

        // Choose the stage with the highest intersection ratio in the active band
        let bestIdx = -1;
        let bestRatio = 0;
        for (let i = 0; i < visibilityRef.current.length; i += 1) {
          if (visibilityRef.current[i] > bestRatio) {
            bestRatio = visibilityRef.current[i];
            bestIdx = i;
          }
        }

        if (bestIdx !== -1) {
          setActiveIndex(bestIdx);
        }
      },
      {
        // Bias detection toward the upper-middle reading zone of the viewport
        rootMargin: "-28% 0px -42% 0px",
        threshold: [0, 0.15, 0.35, 0.55, 0.75, 1],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  function handleSelectStage(index: number) {
    setActiveIndex(index);
  }

  return (
    <section
      id="journey"
      className="overflow-x-clip border-b border-border bg-background py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mb-12 max-w-2xl space-y-3 sm:mb-16">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-accent">
            FELLOWSHIP JOURNEY
          </p>
          <h2 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            The Fellowship Journey
          </h2>
          <p className="text-base leading-relaxed text-foreground-secondary sm:text-lg">
            A clear progression that takes fellows from foundational workflows
            to meaningful product contributions.
          </p>
        </div>

        {/* Two-column editorial layout: 45% left timeline / 55% right sticky visual */}
        <div className="grid gap-10 md:grid-cols-[45fr_55fr] md:items-start md:gap-10 lg:gap-14">
          {/* Left column: vertically stacked timeline stages */}
          <div className="relative space-y-6 md:space-y-16 lg:space-y-24 md:pb-12">
            {/* Vertical editorial timeline rail (tablet & desktop) */}
            <div
              aria-hidden="true"
              className="absolute top-6 bottom-6 left-4 hidden w-px bg-border-strong md:block"
            />

            {stages.map((stage, index) => {
              const isActive = activeIndex === index;

              return (
                <article
                  key={stage.number}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  data-stage-index={index}
                  className="relative md:pl-11"
                >
                  {/* Timeline node dot */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-7 left-[11px] hidden h-2.5 w-2.5 rounded-full border-2 transition-colors duration-300 md:block motion-reduce:transition-none",
                      isActive
                        ? "border-accent bg-accent"
                        : "border-border-strong bg-background"
                    )}
                  />

                  <button
                    type="button"
                    onClick={() => handleSelectStage(index)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "w-full rounded-2xl border p-6 text-left transition-all duration-300 sm:p-7 cursor-pointer motion-reduce:transition-none",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
                      isActive
                        ? "border-accent-border bg-accent-soft/70 shadow-xs"
                        : "border-border bg-surface/70 hover:border-border-strong hover:bg-surface"
                    )}
                  >
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold tracking-wider transition-colors",
                          isActive ? "text-accent" : "text-foreground-muted"
                        )}
                      >
                        {stage.number}
                      </span>
                      <span
                        className={cn(
                          "h-1.5 w-6 rounded-full transition-colors",
                          isActive ? "bg-accent" : "bg-border"
                        )}
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="font-serif text-2xl font-normal tracking-tight text-foreground sm:text-[1.65rem]">
                      {stage.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-foreground-secondary sm:text-base">
                      {stage.description}
                    </p>
                  </button>

                  {/* Mobile inline image: shown below each card on small screens */}
                  <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface md:hidden">
                    <div className="relative aspect-[4/3] w-full">
                      <Image
                        src={stage.image}
                        alt={stage.alt}
                        fill
                        sizes="100vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right column: sticky visual panel on tablet & desktop */}
          <div className="hidden md:block md:sticky md:top-24 md:self-start">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
              <div className="relative aspect-[4/3] w-full">
                {stages.map((stage, index) => {
                  const isActive = activeIndex === index;
                  return (
                    <div
                      key={stage.number}
                      aria-hidden={!isActive}
                      className={cn(
                        "absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none",
                        isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                      )}
                    >
                      <Image
                        src={stage.image}
                        alt={stage.alt}
                        fill
                        priority
                        sizes="(min-width: 768px) 55vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-border bg-surface px-5 py-3.5">
                <p className="font-mono text-xs font-medium text-accent">
                  {stages[activeIndex].number} &mdash;{" "}
                  <span className="text-foreground">
                    {stages[activeIndex].title}
                  </span>
                </p>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {stages.map((stage, index) => (
                    <span
                      key={stage.number}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none",
                        activeIndex === index
                          ? "w-5 bg-accent"
                          : "w-1.5 bg-border-strong"
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
