import Link from "next/link";
import { MenuMiniInterface } from "./MenuMiniInterface";

// Phones and tablets: text on top, centered, with the demo below.
// lg and up: text on the left, demo on the right. The desktop demo is 550px
// wide, so two columns only fit from lg (1024px).
export function HomeHero() {
  return (
    <section className="max-w-[1200px] mx-auto w-full px-3">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
        {/* Text */}
        <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <h1 className="!text-3xl !font-normal">
            Manage your business in real time
          </h1>

          <p className="max-w-[45ch] text-stone-500">
            Update your website anytime, anywhere. Your menu, hours and prices,
            always up to date on your website.
          </p>

          <Link
            href="/login"
            className="w-fit rounded-lg px-6 py-3 bg-teal-400 text-teal-950 font-semibold hover:bg-teal-500 transition-colors"
          >
            Get Started
          </Link>
        </div>

        {/* Minimize Demo */}
        <div className="flex flex-col items-center gap-2">
          <MenuMiniInterface />
          <p className="text-sm text-stone-500">
            Try it: this demo is interactable!
          </p>
        </div>
      </div>
    </section>
  );
}
