import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";

export function HeroSection() {
  return (
    <section
      id="home"
      className="border-b border-border bg-background"
    >
      {/* Full-width editorial illustration banner */}
      <div className="relative h-[240px] w-full overflow-hidden border-b border-border sm:h-[340px] lg:h-[420px] xl:h-[460px]">
        <Image
          src="/images/litf-hero-banner.jpg"
          alt="Illustration of a student working on a laptop at a study desk with books and architectural arches"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_42%]"
        />
      </div>

      {/* Editorial two-column content below banner */}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Hero heading in large serif typography */}
          <div className="space-y-4 lg:col-span-6">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-foreground-muted">
              Learn. Build. Innovate.
            </p>
            <h1 className="font-serif text-4xl font-normal tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Don&apos;t Just Learn Technology. Build What Comes Next.
            </h1>
          </div>

          {/* Right column: Announcement, description, and CTA buttons */}
          <div className="space-y-6 lg:col-span-6 lg:pt-1">
            {/* Updatable announcement area */}
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-accent-border bg-accent-soft px-3.5 py-1.5 text-xs font-medium text-accent">
              <span
                className="h-2 w-2 rounded-full bg-accent"
                aria-hidden="true"
              />
              <span>LDIT Fellowship · Applications Open</span>
              <span className="text-foreground-muted">|</span>
              <span className="text-foreground-secondary">
                LearnDepth Innovation and Technology Fellowship
              </span>
            </div>

            <p className="text-base leading-relaxed text-foreground-secondary sm:text-lg">
              An opportunity to explore emerging technologies, work on
              real-world products, collaborate with industry professionals and
              turn your ideas into meaningful solutions.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                href="/apply"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-7 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Apply for Fellowship
                <ArrowRightIcon size={16} />
              </Link>
              <Link
                href="/#about"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border-strong bg-transparent px-7 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Explore Fellowship
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
