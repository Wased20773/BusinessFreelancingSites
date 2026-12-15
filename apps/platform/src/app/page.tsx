import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { HomeHero } from "@/components/ui/HomeHero";
import { HowItWorks } from "@/components/ui/HowItWorks";
import { FeatureShowcase } from "@/components/ui/FeatureShowcase";
import { PricingSection } from "@/components/ui/PricingSection";
import { ProblemSection } from "@/components/ui/ProblemSection";
import { FaqSection } from "@/components/ui/FaqSection";
import { ContactSection } from "@/components/ui/ContactSection";
import { FadeIn } from "@/components/motion/FadeIn";

export default function HomePage() {
  return (
    <>
      {/* Navigation Bar */}
      <Header />

      {/* Main content */}
      <main className="flex flex-col">
        {/* Hero */}
        <HomeHero />

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
        </div>

        {/* What problem I am solving */}
        <ProblemSection />

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
        </div>

        {/* Workflow cards */}
        <HowItWorks />

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
        </div>

        {/* Feature section */}
        <FadeIn>
          <FeatureShowcase />
        </FadeIn>

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
        </div>

        {/* Billing Plan */}
        <PricingSection />

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
        </div>

        {/* FAQ */}
        <FadeIn>
          <FaqSection />
        </FadeIn>

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
          <div className="border-b-[0.15rem] border-dashed border-section-divider"></div>
        </div>

        {/* Contact Section */}
        <FadeIn direction="right" offset={100}>
          <ContactSection />
        </FadeIn>

        {/* Button to a FULL demo (full navigation with mock data) */}
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}
