import { HomeHero } from "@/components/ui/HomeHero";
import { HowItWorks } from "@/components/ui/HowItWorks";
import { FeatureShowcase } from "@/components/ui/FeatureShowcase";
import { PricingSection } from "@/components/ui/PricingSection";
import { ProblemSection } from "@/components/ui/ProblemSection";
import { FaqSection } from "@/components/ui/FaqSection";
import { ContactSection } from "@/components/ui/ContactSection";
import { FadeIn } from "@/components/motion/FadeIn";
import SectionDivider from "@/components/layout/SectionDivider";

export default function HomePage() {
  // Header and Footer come from (marketing)/layout.tsx.
  return (
    <main className="flex flex-col">
      {/* Hero */}
      <HomeHero />

      <SectionDivider />

      {/* What problem I am solving */}
      <ProblemSection />

      <SectionDivider />

      {/* Workflow cards */}
      <HowItWorks />

      <SectionDivider />

      {/* Feature section */}
      <FadeIn>
        <FeatureShowcase />
      </FadeIn>

      <SectionDivider />

      {/* Billing Plan */}
      <PricingSection />

      <SectionDivider />

      {/* FAQ */}
      <FadeIn>
        <FaqSection />
      </FadeIn>

      <SectionDivider />

      {/* Contact Section */}
      <FadeIn direction="right" offset={100}>
        <ContactSection />
      </FadeIn>

      {/* Button to a FULL demo (full navigation with mock data) */}
    </main>
  );
}
