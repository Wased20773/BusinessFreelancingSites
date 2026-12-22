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
      <h2 className="w-fit mx-auto">{heading}</h2>

      <ol className="flex flex-col gap-4 md:grid md:grid-cols-[1fr_1fr]">
        {steps.map((work, idx) => {
          // A last card that's alone on its row spans both columns.
          const isLoneLast = idx === steps.length - 1 && idx % 2 === 0;

          return (
            <FadeIn
              key={work.heading}
              as="li"
              direction={(idx + 1) % 2 === 0 ? "left" : "right"}
              offset={100}
              className={`overflow-hidden grid grid-rows-[auto_1fr] bg-how-it-works-card rounded-xl ${isLoneLast ? "md:col-span-2" : ""}`}
            >
              {/* Heading */}
              <div className="text-how-it-works-heading-foreground flex items-center gap-2 bg-how-it-works-heading px-2 py-3">
                <div className="size-8 flex items-center justify-center border border-how-it-works-circle-border border-[0.2rem] rounded-full text-lg font-semibold">
                  {idx + 1}
                </div>
                <h3>{work.heading}</h3>
              </div>

              {/* Body */}
              <div className="text-how-it-works-foreground px-5 py-2">
                <p>{work.description}</p>
              </div>
            </FadeIn>
          );
        })}
      </ol>
    </section>
  );
}
