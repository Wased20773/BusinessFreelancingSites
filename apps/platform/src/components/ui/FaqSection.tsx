import { ChevronDown } from "lucide-react";
import { faq } from "@/data/faq";

/*
 *   The homepage's FAQ. Each question is a native <details>, so it opens and
 *   closes without any JavaScript, works with the keyboard, and screen readers
 *   announce it as expandable. The text lives in src/data/faq.ts.
 **/
export function FaqSection() {
  return (
    <section className="max-w-[800px] w-full mx-auto px-3" id="faq">
      <h2 className="w-fit mx-auto text-center">Frequently Asked Questions</h2>
      <p className="text-center text-gray-600 mb-5">
        Can&apos;t find your answer?{" "}
        <a
          href="#contact"
          className="font-semibold text-cyan-700 hover:underline"
        >
          Send us a message
        </a>
        .
      </p>

      <div className="flex flex-col gap-3">
        {faq.map((entry) => (
          <details
            key={entry.question}
            className="group rounded-xl border border-gray-200 bg-white shadow-sm open:border-cyan-300"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
              {entry.question}
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180"
              />
            </summary>

            <p className="px-5 pb-4 text-gray-600">{entry.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
