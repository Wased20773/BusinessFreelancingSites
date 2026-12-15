"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { NavGroup } from "@/data/homeLinks";

/*
 *   Burger button and slide-down menu for small screens (hidden from md up,
 *   where the NavDropdowns take over).
 *
 *   - The panel drops down below the header pill, full width.
 *   - Escape, clicking outside, picking a link, or widening the window
 *     past md closes it.
 **/
export default function MobileNav({ groups }: { groups: NavGroup[] }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    // Close when clicking anywhere outside the button or panel.
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    // Close on Escape and hand focus back to the burger button.
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    // Close if the window grows to md, where this menu is hidden anyway.
    // 48rem matches Tailwind's md breakpoint.
    const desktop = window.matchMedia("(min-width: 48rem)");
    function handleBreakpoint(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", handleBreakpoint);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleBreakpoint);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="md:hidden flex items-center">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="relative size-10 rounded-full transition duration-200 ease-out hover:bg-cyan-400/60 aria-expanded:bg-cyan-400/60"
      >
        {/* Three bars that turn into an X when open. */}
        <span
          aria-hidden="true"
          className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-current transition duration-200 ease-out ${
            open ? "rotate-45" : "-translate-y-[7px]"
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-current transition duration-200 ease-out ${
            open ? "opacity-0" : ""
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute left-1/2 top-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-current transition duration-200 ease-out ${
            open ? "-rotate-45" : "translate-y-[7px]"
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            // Positioned against the nav pill (which is `relative`), so the
            // panel spans the pill's full width.
            className="absolute inset-x-0 top-full mt-3 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl bg-home-nav-menu p-4 shadow-lg"
          >
            <div className="grid gap-5 sm:grid-cols-3">
              {groups.map((group) => {
                const headingId = `${panelId}-${group.label}`;
                return (
                  <div key={group.label}>
                    <p
                      id={headingId}
                      className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-home-nav-menu-title"
                    >
                      {group.label}
                    </p>
                    <ul
                      aria-labelledby={headingId}
                      className="flex flex-col gap-1"
                    >
                      {group.links.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="block rounded-lg px-3 py-2 transition duration-200 ease-out hover:bg-cyan-400/30"
                          >
                            {link.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
