import { HeroText } from "./HeroText";
import { MenuMiniInterface } from "./MenuMiniInterface";

// Phones and tablets: text on top, centered, with the demo below.
// lg and up: text on the left, demo on the right. The desktop demo is 550px
// wide, so two columns only fit from lg (1024px).
// min-h, not h: the hero fills the screen (minus 172px) but can still grow.
// With a fixed height, content taller than the screen (phones, short
// windows) spilled out over the next section. justify-center keeps the
// content in the middle when there's room to spare.
export function HomeHero() {
  return (
    <section className="max-w-[1200px] min-h-[calc(100vh-172px)] flex flex-col justify-center mx-auto w-full px-3">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
        {/* Text: the heading types itself out, then the rest fades in */}
        <HeroText />

        {/* Minimize Demo */}
        <div className="flex flex-col items-center gap-2">
          <MenuMiniInterface />
        </div>
      </div>
    </section>
  );
}
