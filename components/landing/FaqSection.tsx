"use client";

import * as React from "react";
import { SectionHeader } from "@/components/ui";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "What is the LDIT Fellowship?",
    answer:
      "The LearnDepth Innovation and Technology Fellowship (LDIT Fellowship) is a structured innovation and technology fellowship where selected participants explore emerging technologies, adopt modern AI-powered development workflows, collaborate with industry professionals, and contribute to real-world products and initiatives.",
  },
  {
    question: "Who can apply?",
    answer:
      "Motivated students and aspiring innovators interested in technology, AI and automation, product development, research and innovation, and building practical solutions are welcome to apply. Curiosity, consistency, willingness to learn, and ownership matter most.",
  },
  {
    question: "Is this a conventional training programme?",
    answer:
      "No. Rather than passive classroom lectures or rigid syllabus modules, the LDIT Fellowship is structured around hands-on exploration, practical assignments, team collaboration, and contributing to real products and initiatives.",
  },
  {
    question: "Do I need prior programming experience?",
    answer:
      "Prior experience can be helpful depending on the domain you choose to focus on, though applicants with strong curiosity, problem-solving drive, and a willingness to learn modern AI-assisted tools and workflows are encouraged to apply.",
  },
  {
    question: "Will I work on real products?",
    answer:
      "Yes. During the Product Integration stage, fellows collaborate with teams and contribute to real LearnDepth products, AI-powered applications, automation workflows, web platforms, or research and innovation initiatives.",
  },
  {
    question: "Will mentors be available?",
    answer:
      "Yes. Working industry professionals contribute to the fellowship through focused sessions, mentoring, project reviews, and practical guidance.",
  },
  {
    question: "Is the fellowship online or offline?",
    answer:
      "Details regarding the delivery format and schedule will be shared with shortlisted applicants.",
  },
  {
    question: "Is there a stipend?",
    answer:
      "Details regarding fellowship structure and any associated provisions will be shared with shortlisted applicants.",
  },
  {
    question: "Will I receive a certificate?",
    answer:
      "Fellows who complete the programme and present their work during the Showcase stage receive recognition for their contributions. Specific credential details will be shared with shortlisted applicants.",
  },
  {
    question: "How does the selection process work?",
    answer:
      "Submitted applications are reviewed by the fellowship team based on interest, motivation, and readiness to contribute. Further details on the selection stages will be shared with shortlisted applicants.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  return (
    <section
      id="faqs"
      className="border-t border-border bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="FAQs"
          title="Frequently Asked Questions"
          description="Clear answers on how the fellowship works, who it is for, and what to expect."
          align="center"
        />

        <div className="mt-12 divide-y divide-border rounded-2xl border border-border bg-background">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;

            return (
              <div key={faq.question}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-surface/60 cursor-pointer"
                >
                  <span className="text-sm font-semibold text-foreground sm:text-base">
                    {faq.question}
                  </span>
                  <ChevronDownIcon
                    size={18}
                    className={cn(
                      "shrink-0 text-foreground-muted transition-transform duration-200",
                      isOpen && "rotate-180 text-accent"
                    )}
                  />
                </button>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="px-6 pb-5"
                >
                  <p className="text-sm leading-relaxed text-foreground-secondary">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
