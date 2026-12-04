"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/*
 *   The way the content travels while it fades in.
 *   "up" starts below its spot and rises into place, "left" starts to the
 *   right and slides left, and so on. "none" only fades.
 **/
export type FadeDirection = "up" | "down" | "left" | "right" | "none";

/*
 *   The tag FadeIn renders as. Inside a grid, flex or list, render it as the
 *   item itself (as="li", with the item's classes in className) instead of
 *   wrapping the item: a wrapper becomes the grid/flex item, so col-span,
 *   equal heights and ul > li all break.
 **/
const TAGS = {
  div: motion.div,
  li: motion.li,
  section: motion.section,
  article: motion.article,
};

type FadeInProps = {
  children: ReactNode;
  as?: keyof typeof TAGS;
  direction?: FadeDirection;
  offset?: number;
  delay?: number;
  duration?: number;
  amount?: number;
  once?: boolean;
  className?: string;
};

// Where it starts for each direction, before sliding to { x: 0, y: 0 }.
function startPosition(direction: FadeDirection, offset: number) {
  switch (direction) {
    case "up":
      return { x: 0, y: offset };
    case "down":
      return { x: 0, y: -offset };
    case "left":
      return { x: offset, y: 0 };
    case "right":
      return { x: -offset, y: 0 };
    case "none":
      return { x: 0, y: 0 };
  }
}

export function FadeIn({
  children,
  as = "div",
  direction = "up",
  offset = 40,
  delay = 0,
  duration = 0.8,
  amount = 0.2,
  once = true,
  className,
}: FadeInProps) {
  const Tag = TAGS[as];

  return (
    <Tag
      className={className}
      initial={{ opacity: 0, ...startPosition(direction, offset) }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: "easeOut" }}
    >
      {children}
    </Tag>
  );
}
