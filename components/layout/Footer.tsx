import Image from "next/image";
import Link from "next/link";
import lditLogo from "@/app/(public)/LDIT Logo.png";

const footerLinks = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Fellowship Journey", href: "/#journey" },
  { label: "Domains", href: "/#domains" },
  { label: "FAQs", href: "/#faqs" },
  { label: "Apply Now", href: "/apply" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-3">
            <Link href="/#home" className="inline-block">
              <Image
                src={lditLogo}
                alt="LearnDepth Innovation and Technology - LDIT"
                className="h-14 w-auto object-contain sm:h-16"
              />
            </Link>
            <p className="text-sm leading-relaxed text-foreground-secondary">
              LearnDepth Innovation and Technology Fellowship (LDIT Fellowship)
            </p>
            <p className="text-xs font-medium text-foreground-muted">
              Learn. Build. Innovate.
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Navigation
            </p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-foreground-secondary transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              Contact
            </p>
            <div className="space-y-2 text-sm text-foreground-secondary">
              <p>
                Email:{" "}
                <a
                  href="mailto:learndepthacademy@gmail.com"
                  className="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  learndepthacademy@gmail.com
                </a>
              </p>
              <p>
                Website:{" "}
                <a
                  href="https://learndepthacademy.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  learndepthacademy.com
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-foreground-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 LearnDepth Academy LLP. All rights reserved.</p>
          <p>LearnDepth Innovation and Technology Fellowship (LDIT)</p>
        </div>
      </div>
    </footer>
  );
}
