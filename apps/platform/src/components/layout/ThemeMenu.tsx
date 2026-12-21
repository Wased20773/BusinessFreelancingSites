"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, SunMoon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useId, useRef, useState } from "react";
import { getThemeOption, themeOptions } from "@/lib/theme/themeOptions";
import { useHasMounted } from "@/lib/theme/useHasMounted";

/*
 *   Theme dropdown in the homepage nav bar, left of Login.
 *
 *   - The round button shows the current choice (monitor, sun or moon).
 *   - Clicking it opens System / Light / Dark. Picking one applies it and
 *     closes the menu.
 *   - Escape, clicking outside, or tabbing away closes it, the same as the
 *     other nav dropdowns (NavDropdown).
 *
 *   See docs/theme-preferences.md.
 **/
export default function ThemeMenu() {
  const { theme, setTheme } = useTheme();
  const hasMounted = useHasMounted();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // The saved choice is only known in the browser (see useHasMounted).
  const current = hasMounted ? getThemeOption(theme) : null;
  const ButtonIcon = current?.icon ?? SunMoon;

  // Close when clicking anywhere outside this dropdown.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative flex items-center"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
      // Close when keyboard focus moves somewhere outside this dropdown.
      onBlur={(e) => {
        if (!containerRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={current ? `Theme: ${current.label}` : "Theme"}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="flex size-10 shrink-0 items-center justify-center rounded-full transition duration-200 ease-out hover:bg-cyan-400/60 aria-expanded:bg-cyan-400/60"
      >
        <ButtonIcon size={20} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            // pt-3 (not mt-3) keeps the gap part of this dropdown.
            className="absolute right-0 top-full pt-3"
          >
            <ul
              aria-label="Theme"
              className="min-w-40 flex flex-col gap-1 rounded-xl bg-home-nav-menu p-2 shadow-lg"
            >
              {themeOptions.map(({ value, label, icon: Icon }) => {
                const isActive = current?.value === value;

                return (
                  <li key={value}>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setTheme(value);
                        setOpen(false);
                        buttonRef.current?.focus();
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition duration-200 ease-out hover:bg-cyan-400/30 aria-pressed:font-semibold"
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span className="flex-1">{label}</span>
                      {isActive && <Check size={16} aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
