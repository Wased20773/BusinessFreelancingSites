import Logo from "../../public/logo.svg";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { HomeHero } from "@/components/ui/HomeHero";
import { MenuMiniInterface } from "@/components/ui/MenuMiniInterface";
import { HowItWorks } from "@/components/ui/HowItWorks";
import { FeatureShowcase } from "@/components/ui/FeatureShowcase";

export default function HomePage() {
  return (
    <>
      {/* Navigation Bar */}
      <Header />

      {/* Main content */}
      <main className="flex flex-col gap-2">
        {/* Hero */}
        <HomeHero />

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed"></div>
          <div className="border-b-[0.15rem] border-dashed"></div>
        </div>

        {/* <MenuMiniInterface /> */}

        {/* Workflow cards */}
        <HowItWorks />

        {/* Feature section */}
        <FeatureShowcase />

        {/* Contact Section */}
        <section id="contact"></section>
      </main>

      {/* Footer */}
      {/* <Footer /> */}
    </>
  );
}
