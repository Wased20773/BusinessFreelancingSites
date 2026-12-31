import { howItWorks, type HowItWorksStep } from "@/data/howItWorks";
import { FadeIn } from "../motion/FadeIn";

/*
 *   Numbered step cards. The homepage uses the defaults; For Developers
 *   passes its own heading and steps.
 **/
export function HowItWorks({
  id = "how-it-works",
  heading = "How It Works",
  steps = howItWorks,
}: {
  id?: string;
  heading?: string;
  steps?: HowItWorksStep[];
}) {
  return (
    <section className="max-w-[1200px] mx-auto px-3" id={id}>
      <h2 className="w-fit mx-auto mb-5">{heading}</h2>

      {/* One row on wide screens, however many steps there are */}
      <ol className="grid gap-4 md:grid-cols-2 lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr">
        {steps.map((work, idx) => {
          // A last card that's alone on its row spans both columns.
          const isLoneLast = idx === steps.length - 1 && idx % 2 === 0;

          return (
            <FadeIn
              key={work.heading}
              as="li"
              delay={idx * 0.1}
              className={`flex flex-col gap-2 rounded-lg border border-how-it-works-border bg-how-it-works-card p-5 ${isLoneLast ? "md:max-lg:col-span-2" : ""}`}
            >
              <span className="text-5xl text-how-it-works-number">
                {idx + 1}
              </span>
              <h3 className="mt-3 !text-lg text-how-it-works-heading-foreground">
                {work.heading}
              </h3>
              <p className="text-how-it-works-foreground">{work.description}</p>
            </FadeIn>
          );
        })}
      </ol>
    </section>
  );
}
