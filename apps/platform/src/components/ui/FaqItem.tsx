"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/*
 *   One FAQ question that slides its answer open and closed.
 *
 *   A native <details> can't animate closing in every browser (it hides the
 *   answer instantly), so this is a button plus a panel instead, wired up for
 *   screen readers the same way (aria-expanded / aria-controls).
 *
 *   The slide is the grid-rows trick: the panel is a one-row grid whose row
 *   goes from 0fr (no height) to 1fr (the answer's full height), and CSS
 *   can transition between the two. Height: auto can't be transitioned.
 *   The answer stays in the page while closed (good for search engines);
 *   inert keeps it out of the tab order and screen readers until opened.
 **/
export function FaqItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-question`;
  const panelId = `${id}-answer`;

  return (
    <div
      // Colors: the FAQ Item Set in app/globals.css
      className={`rounded-xl border-b-[0.15rem] bg-faq-item shadow-sm transition-colors ${isOpen ? "border-faq-item-border-open" : "border-faq-item-border"}`}
    >
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((open) => !open)}
          className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-foreground"
        >
          {question}
          <ChevronDown
            aria-hidden="true"
            className={`size-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180 text-faq-item-icon-open" : "text-faq-item-icon"}`}
          />
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!isOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        {/* overflow-hidden lets the row shrink below the answer's height */}
        <div className="overflow-hidden">
          <p className="px-5 pb-4 text-muted-foreground">{answer}</p>
        </div>
      </div>
    </div>
  );
}
