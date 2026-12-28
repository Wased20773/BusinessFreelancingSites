"use client";

import Image from "next/image";
import { Mail, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useState } from "react";
import { workers } from "@/data/aboutUs";

// Shown while the worker is selected. Other roles get no glow.
const ROLE_GLOW: Record<string, string> = {
  // "Founder & Software Engineer": "shadow-[0_0_15px_var(--color-ceo-glow)]",
};

// Each card is 2 columns wide, so a row that isn't full can be centered.
function cardColumns(idx: number, count: number) {
  const isAloneInTwos = count % 2 === 1 && idx === count - 1;
  const leftInThrees = count % 3;
  const startsLastRow = leftInThrees > 0 && idx === count - leftInThrees;

  const twoAcross = isAloneInTwos ? "lg:col-start-2" : "";
  const threeAcross = !startsLastRow
    ? ""
    : leftInThrees === 1
      ? "xl:col-start-3"
      : "xl:col-start-2";

  return `lg:col-span-2 xl:col-span-2 ${twoAcross} ${threeAcross}`;
}

// Clicking a worker lights up their image and shows their story below it.
export default function WorkerGallery() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    // Dense: the next workers stay beside the selected one, above the story.
    <div className="mx-auto grid w-full max-w-[1000px] grid-flow-dense gap-x-8 px-5 lg:grid-cols-4 xl:grid-cols-6">
      {Object.entries(workers).map(([firstName, worker], idx, all) => {
        const isOpen = selected === firstName;
        const storyId = `${firstName}-story`;

        return (
          <Fragment key={firstName}>
            <h2
              className={`mx-auto w-full max-w-[280px] pb-8 !text-xl ${cardColumns(idx, all.length)}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? storyId : undefined}
                onClick={() => setSelected(isOpen ? null : firstName)}
                className="group w-full cursor-pointer text-center"
              >
                <span
                  className={`relative mb-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-panel-border bg-panel transition duration-500 ${
                    isOpen
                      ? (ROLE_GLOW[worker.role] ?? "")
                      : "brightness-[0.35] grayscale group-hover:brightness-[0.6]"
                  }`}
                >
                  {worker.image ? (
                    <Image
                      src={worker.image}
                      alt=""
                      fill
                      sizes="280px"
                      className="object-cover"
                    />
                  ) : (
                    <User
                      size={80}
                      aria-hidden="true"
                      className="text-muted-foreground"
                    />
                  )}
                </span>
                <span className="block text-base font-semibold">
                  {worker.fullName}
                </span>
                <span className="block text-base font-normal text-muted-foreground">
                  {worker.role}
                </span>
                {worker.email && (
                  <span className="text-base font-normal mx-auto flex w-fit items-center gap-2 underline text-muted-foreground">
                    <Mail aria-hidden="true" /> {worker.email}
                  </span>
                )}
              </button>
            </h2>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.article
                  id={storyId}
                  aria-label={`${worker.fullName}'s story`}
                  className="col-span-full overflow-hidden"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  <div className="mx-auto flex max-w-[700px] flex-col gap-6 pb-10">
                    {worker.story.map(({ heading, description }) => (
                      <div key={heading}>
                        <h3 className="mb-2 !text-2xl">{heading}</h3>
                        <p>{description}</p>
                      </div>
                    ))}
                  </div>
                </motion.article>
              )}
            </AnimatePresence>
          </Fragment>
        );
      })}
    </div>
  );
}
