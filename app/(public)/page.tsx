import {
  AboutSection,
  DomainsSection,
  EligibilitySection,
  FaqSection,
  FinalCtaSection,
  HeroSection,
  JourneySection,
  MissionStatementSection,
  ProjectsSection,
  WhyJoinSection,
} from "@/components/landing";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <MissionStatementSection />
      <AboutSection />
      <WhyJoinSection />
      <JourneySection />
      <DomainsSection />
      <ProjectsSection />
      <EligibilitySection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
