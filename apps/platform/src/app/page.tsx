import Logo from "../../public/logo.svg";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { HomeHero } from "@/components/ui/HomeHero";
import { MenuMiniInterface } from "@/components/ui/MenuMiniInterface";

export default function HomePage() {
  return (
    <>
      {/* Navigation Bar */}
      <Header />

      {/* Main content */}
      <main>
        {/* Hero */}
        <HomeHero />

        <div className="flex flex-col gap-2 my-10">
          <div className="border-b-[0.15rem] border-dashed"></div>
          <div className="border-b-[0.15rem] border-dashed"></div>
        </div>

        <MenuMiniInterface />

        {/* Workflow cards */}
        <section className="px-3"></section>

        {/* Feature section */}
        <section className="px-3" id="features"></section>

        {/* Contact Section */}
        <section id="contact"></section>
      </main>

      {/* Footer */}
      {/* <Footer /> */}
    </>
  );
}
