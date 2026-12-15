"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

const HEADING = "Manage your business in real time";

/*
 *   Timing (seconds).
 *   - The heading types itself out, letter by letter, with a blinking caret.
 *   - When it's done, the paragraph fades up, then the Get Started button.
 *   With the system "reduce motion" setting on, the heading shows in full
 *   right away and the rest only fades in.
 **/
const TYPE = { startDelay: 0.3, secondsPerLetter: 0.03 };
const REVEAL = { afterTyping: 0.45, buttonAfterParagraph: 0.15, duration: 0.4 };

/*
 *   The hero's heading, paragraph and button.
 *
 *   Typing works by animating a number from 0 to the heading's length and
 *   showing that many letters (free Motion has no typewriter component).
 *   The full heading is always in the page for search engines and screen
 *   readers (sr-only), and an invisible copy holds its size, so nothing below
 *   it jumps while it types.
 **/
export function HeroText() {
  const prefersReducedMotion = useReducedMotion();
  const letters = useMotionValue(0);
  const typedText = useTransform(letters, (count) =>
    HEADING.slice(0, Math.round(count)),
  );
  const [isTyped, setIsTyped] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const controls = animate(letters, HEADING.length, {
      delay: TYPE.startDelay,
      duration: HEADING.length * TYPE.secondsPerLetter,
      ease: "linear",
      onComplete: () => setIsTyped(true),
    });

    return () => controls.stop();
  }, [letters, prefersReducedMotion]);

  const showRest = isTyped || Boolean(prefersReducedMotion);
  const hidden = { opacity: 0, y: 12 };
  const shown = { opacity: 1, y: 0 };

  return (
    <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
      <h1 className="relative !text-3xl">
        {/* What search engines and screen readers get. */}
        <span className="sr-only">{HEADING}</span>

        {/* Invisible full heading: keeps the space so the page doesn't jump. */}
        <span aria-hidden="true" className="invisible">
          {HEADING}
        </span>

        {/* What people see type out, on top of the invisible copy. */}
        <span aria-hidden="true" className="absolute inset-0">
          {prefersReducedMotion ? (
            HEADING
          ) : (
            <>
              <motion.span>{typedText}</motion.span>

              <span className="relative inline-block h-[1em] w-0">
                <motion.span
                  className="absolute inset-y-0 left-0.5 w-[3px] translate-y-[0.1em] bg-teal-500"
                  // Blinks while typing, then fades away.
                  animate={isTyped ? { opacity: 0 } : { opacity: [1, 1, 0, 0] }}
                  transition={
                    isTyped
                      ? { duration: 0.3, delay: 0.6 }
                      : {
                          duration: 0.6,
                          repeat: Infinity,
                          times: [0, 0.5, 0.5, 1],
                        }
                  }
                />
              </span>
            </>
          )}
        </span>
      </h1>

      <motion.p
        className="max-w-[45ch] text-muted-foreground"
        initial={hidden}
        animate={showRest ? shown : hidden}
        transition={{
          duration: REVEAL.duration,
          ease: "easeOut",
          delay: REVEAL.afterTyping,
        }}
      >
        Update your website anytime, anywhere. Your menu, hours and prices,
        always up to date on your website.
      </motion.p>

      <motion.div
        initial={hidden}
        animate={showRest ? shown : hidden}
        transition={{
          duration: REVEAL.duration,
          ease: "easeOut",
          delay: REVEAL.afterTyping + REVEAL.buttonAfterParagraph,
        }}
      >
        <Link
          href="/login"
          className="block w-fit rounded-lg px-6 py-3 bg-login-button text-login-button-foreground font-semibold opacity-75 hover:opacity-100 transition-opacity"
        >
          Get Started
        </Link>
      </motion.div>
    </div>
  );
}
