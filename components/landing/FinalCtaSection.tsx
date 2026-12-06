import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";

export function FinalCtaSection() {
  return (
    <section className="border-t border-border bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-accent-border bg-surface p-8 shadow-xs sm:p-12 lg:p-16">
          <div className="mx-auto max-w-2xl space-y-6 text-center">
            <span className="inline-flex items-center rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-mono text-xs font-medium text-accent">
              LearnDepth Innovation and Technology Fellowship
            </span>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Your Next Chapter Starts With What You Build.
            </h2>
            <p className="text-base leading-relaxed text-foreground-secondary sm:text-lg">
              Take the first step towards becoming a builder, problem-solver and
              innovator.
            </p>
            <div className="pt-2">
              <Link
                href="/apply"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-7 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Apply for LDIT Fellowship
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
