import { howItWorks } from "@/data/howItWorks";

export function HowItWorks() {
  return (
    <section className="max-w-[1200px] mx-auto px-3" id="how-it-works">
      <h2 className="w-fit mx-auto">How It Works</h2>

      <ol className="flex flex-col gap-4 md:grid md:grid-cols-[1fr_1fr]">
        {howItWorks.map((work, idx) => (
          <li
            key={work.heading}
            className={`overflow-hidden grid grid-rows-[auto_1fr] bg-slate-300 rounded-xl${idx + 1 === howItWorks.length ? idx % 2 === 0 && " md:col-span-2" : ""}`}
          >
            {/* Heading */}
            <div className="text-slate-200 flex items-center gap-2 bg-slate-600 px-2 py-3">
              <div className="size-8 flex items-center justify-center border border-[0.2rem] rounded-full text-lg font-semibold">
                {idx + 1}
              </div>
              <h3>{work.heading}</h3>
            </div>

            {/* Body */}
            <div className="text-slate-700 px-5 py-2">
              <p>{work.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
