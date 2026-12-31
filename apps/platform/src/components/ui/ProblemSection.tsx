import { newWaySteps, standardSteps, problemCosts } from "@/data/problems";
import { FadeIn } from "../motion/FadeIn";

/*
 *   The homepage's "why": how long a small change takes the old way and with
 *   Business Platform, and what the old way costs.
 *   The text lives in src/data/problems.ts.
 **/
export function ProblemSection() {
  return (
    <section className="max-w-[1200px] mx-auto px-3" id="problem">
      <h2 className="w-fit mx-auto text-center">
        Changing a price shouldn&apos;t take a week
      </h2>
      <p className="text-center text-muted-foreground mb-5">
        Your website should show what&apos;s true today.
      </p>

      {/* Before / After */}
      <div className="grid gap-4 md:grid-cols-2">
        <WayCard
          label="The old way"
          time="Days"
          timeClass="text-problem-card-old"
          steps={standardSteps}
        />
        <WayCard
          label="With Business Platform"
          time="Instantly"
          timeClass="text-problem-card-new"
          steps={newWaySteps}
          delay={0.1}
        />
      </div>

      {/* What the old way costs */}
      <ul className="grid gap-6 mt-8 px-5 md:grid-cols-3">
        {problemCosts.map((cost, idx) => {
          const Icon = cost.icon;

          return (
            <FadeIn
              key={cost.title}
              as="li"
              delay={idx * 0.1}
              className="flex gap-3"
            >
              <Icon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-problem-card-icon"
              />
              <div>
                <h3 className="!text-base text-problem-card-foreground">
                  {cost.title}
                </h3>
                <p className="text-problem-card-muted-foreground">
                  {cost.description}
                </p>
              </div>
            </FadeIn>
          );
        })}
      </ul>

      <FadeIn>
        <p className="mt-8 text-center text-problem-card-muted-foreground">
          <span className="font-semibold text-problem-card-foreground">
            For developers:
          </span>{" "}
          the business updates its own info, and your site reads it through the
          API.
        </p>
      </FadeIn>
    </section>
  );
}

function WayCard({
  label,
  time,
  timeClass,
  steps,
  delay,
}: {
  label: string;
  time: string;
  timeClass: string;
  steps: string[];
  delay?: number;
}) {
  return (
    <FadeIn
      delay={delay}
      className="rounded-lg border border-problem-card-border bg-problem-card p-5"
    >
      <h3 className="!text-lg text-problem-card-foreground">{label}</h3>
      <p className={`my-4 text-5xl ${timeClass}`}>{time}</p>

      <ol className="divide-y divide-problem-card-border text-problem-card-muted-foreground">
        {steps.map((step) => (
          <li key={step} className="py-2 last:pb-0">
            {step}
          </li>
        ))}
      </ol>
    </FadeIn>
  );
}
