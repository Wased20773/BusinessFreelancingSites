import { ArrowDown, CodeXml } from "lucide-react";
import { newWaySteps, standardSteps, problemCosts } from "@/data/problems";
import { FadeIn } from "../motion/FadeIn";

/*
 *   The homepage's "why": the loop of texting a developer for every small
 *   change, what it costs, and the same moment with Business Platform.
 *   The text lives in src/data/problems.ts.
 **/
export function ProblemSection() {
  return (
    <section className="max-w-[1200px] mx-auto px-3" id="problem">
      <h2 className="w-fit mx-auto text-center">
        Changing a price shouldn&apos;t take a week
      </h2>
      <p className="text-center text-muted-foreground mb-5">
        Your website should show what&apos;s true today. Getting there usually
        looks like this:
      </p>

      {/* Before / After (colors: the Old Way and New Way Card Sets in globals.css) */}
      <FadeIn>
        <div className="grid gap-4 md:grid-cols-2">
          <StepsCard
            label="The old way"
            steps={standardSteps}
            cardClass="border-old-way-card-border bg-old-way-card"
            labelClass="text-old-way-label"
            stepClass="bg-old-way-step text-old-way-step-foreground"
            arrowClass="text-old-way-arrow"
          />
          <StepsCard
            label="With Business Platform"
            steps={newWaySteps}
            cardClass="border-new-way-card-border bg-new-way-card"
            labelClass="text-new-way-label"
            stepClass="bg-new-way-step text-new-way-step-foreground"
            arrowClass="text-new-way-arrow"
          />
        </div>
      </FadeIn>

      {/* What the standard costs */}
      <ul className="grid gap-4 mt-6 md:grid-cols-3">
        {problemCosts.map((cost) => {
          const Icon = cost.icon;

          return (
            <FadeIn
              key={cost.title}
              as="li"
              direction="right"
              offset={150}
              amount={0.5}
              // Colors: the Problem Card Set in globals.css
              className="flex flex-col gap-2 rounded-xl border border-problem-card-border bg-problem-card p-5 shadow-sm"
            >
              <Icon
                aria-hidden="true"
                className="size-8 text-problem-card-icon"
              />
              <h3 className="text-lg font-semibold text-problem-card-foreground">
                {cost.title}
              </h3>
              <p className="text-problem-card-muted-foreground">
                {cost.description}
              </p>
            </FadeIn>
          );
        })}
      </ul>

      {/* The developer's side (colors: the Developer Card Set in globals.css) */}
      <FadeIn direction="left" offset={150}>
        <div className="flex flex-col gap-3 mt-4 rounded-xl bg-developer-card p-5 text-developer-card-foreground sm:flex-row sm:items-center">
          <CodeXml aria-hidden="true" className="size-8 shrink-0" />
          <p>
            <span className="font-semibold text-developer-card-title">
              And for developers:
            </span>{" "}
            No more dropping real work to update a phone number. The business
            handles its own info through the dashboard, and your site reads it
            through the API, so you can focus on building.
          </p>
        </div>
      </FadeIn>
    </section>
  );
}

function StepsCard({
  label,
  steps,
  cardClass,
  labelClass,
  stepClass,
  arrowClass,
}: {
  label: string;
  steps: string[];
  cardClass: string;
  labelClass: string;
  stepClass: string;
  arrowClass: string;
}) {
  return (
    <div className={`rounded-2xl border p-5 ${cardClass}`}>
      <h3
        className={`mb-4 text-sm font-semibold uppercase tracking-wide ${labelClass}`}
      >
        {label}
      </h3>

      <ol className="flex flex-col items-stretch">
        {steps.map((step, idx) => (
          <li key={step} className="flex flex-col items-center">
            {idx > 0 && (
              <ArrowDown
                aria-hidden="true"
                className={`my-1 size-5 ${arrowClass}`}
              />
            )}
            <p
              className={`w-full rounded-lg px-4 py-3 text-center shadow-sm ${stepClass}`}
            >
              {step}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
