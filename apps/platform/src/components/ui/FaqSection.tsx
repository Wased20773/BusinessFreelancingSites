import { faq } from "@/data/faq";
import { FaqItem } from "./FaqItem";

/*
 *   The homepage's FAQ. Each question is a FaqItem that slides its answer
 *   open and closed. The text lives in src/data/faq.ts.
 **/
export function FaqSection() {
  return (
    <section className="max-w-[800px] w-full mx-auto px-3" id="faq">
      <h2 className="w-fit mx-auto text-center">Frequently Asked Questions</h2>
      <p className="text-center text-muted-foreground mb-5">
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
          <FaqItem
            key={entry.question}
            question={entry.question}
            answer={entry.answer}
          />
        ))}
      </div>
    </section>
  );
}
