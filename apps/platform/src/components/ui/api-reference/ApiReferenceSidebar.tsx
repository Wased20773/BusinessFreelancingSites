"use client";

import { ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

export type ApiReferenceSidebarItem = {
  id: string;
  label: string;
  method?: string;
};

type ApiReferenceSidebarProps = {
  intro?: ApiReferenceSidebarItem;
  items: ApiReferenceSidebarItem[];
  outro?: ApiReferenceSidebarItem;
  variant: "public" | "workspace";
  // Button, panel and group heading text.
  label?: string;
};

// stickyTopPx must match buttonTop.
const PLACEMENT = {
  public: { sidebarTop: "lg:top-28", buttonTop: "top-24", stickyTopPx: 96 },
  workspace: { sidebarTop: "lg:top-5", buttonTop: "top-3", stickyTopPx: 12 },
};

// Side menu on wide screens; a button + slide-in panel on small ones.
export default function ApiReferenceSidebar({
  intro,
  items,
  outro,
  variant,
  label = "Endpoints",
}: ApiReferenceSidebarProps) {
  const placement = PLACEMENT[variant];
  const panelId = useId();

  const [activeId, setActiveId] = useState(intro?.id ?? items[0]?.id);
  const [isOpen, setIsOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  const isClickScrolling = useRef(false);
  const scrollEndTimer = useRef<number | undefined>(undefined);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Highlight the first section near the top of the screen.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const ids = [intro, ...items, outro]
      .filter((item) => item !== undefined)
      .map((item) => item.id);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }

        if (isClickScrolling.current) return;

        const first = ids.find((id) => visible.has(id));
        if (first) setActiveId(first);
      },
      { rootMargin: "-15% 0px -60% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [intro, items, outro]);

  // Shrink the button once its spot scrolls past.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const stickyLine = entry.rootBounds?.top ?? 0;
        setIsCompact(
          !entry.isIntersecting && entry.boundingClientRect.top < stickyLine,
        );
      },
      {
        // The workspace scrolls inside <main>, public pages scroll the window.
        root: variant === "workspace" ? sentinel.closest("main") : null,
        rootMargin: `-${placement.stickyTopPx}px 0px 0px 0px`,
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [placement.stickyTopPx, variant]);

  // Keep a clicked link highlighted until its jump stops scrolling.
  useEffect(() => {
    function handleScroll() {
      if (isClickScrolling.current) waitForScrollEnd();
    }

    document.addEventListener("scroll", handleScroll, { capture: true });
    return () => {
      document.removeEventListener("scroll", handleScroll, { capture: true });
      window.clearTimeout(scrollEndTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      openButtonRef.current?.focus({ preventScroll: true });
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function waitForScrollEnd() {
    window.clearTimeout(scrollEndTimer.current);
    scrollEndTimer.current = window.setTimeout(() => {
      isClickScrolling.current = false;
    }, 150);
  }

  function handleLinkClick(id: string) {
    setActiveId(id);
    isClickScrolling.current = true;
    waitForScrollEnd();
    setIsOpen(false);
  }

  function closePanel() {
    setIsOpen(false);
    openButtonRef.current?.focus({ preventScroll: true });
  }

  function renderLink(item: ApiReferenceSidebarItem) {
    const isActive = item.id === activeId;

    return (
      <a
        href={`#${item.id}`}
        aria-current={isActive ? "location" : undefined}
        className={[
          "flex min-w-0 items-baseline gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted",
          isActive ? "bg-muted font-medium" : "text-muted-foreground",
        ].join(" ")}
        onClick={() => handleLinkClick(item.id)}
      >
        {item.method && (
          <span className="shrink-0 text-xs font-semibold text-api-ref-method">
            {item.method}
          </span>
        )}
        <span className="truncate">{item.label}</span>
      </a>
    );
  }

  const links = (
    <>
      {intro && (
        <ul className="mb-4 space-y-1">
          <li>{renderLink(intro)}</li>
        </ul>
      )}

      <p className="px-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>{renderLink(item)}</li>
        ))}
      </ul>

      {outro && (
        <ul className="mt-4 space-y-1 border-t border-panel-divider pt-3">
          <li>{renderLink(outro)}</li>
        </ul>
      )}
    </>
  );

  return (
    <>
      <aside
        className={`hidden self-start lg:sticky lg:block ${placement.sidebarTop}`}
      >
        <nav
          aria-label="On this page"
          className="max-h-[calc(100dvh-9rem)] overflow-y-auto rounded-2xl border border-panel-border bg-panel p-3 shadow-sm"
        >
          {links}
        </nav>
      </aside>

      <div ref={sentinelRef} aria-hidden="true" className="h-px lg:hidden" />

      <div
        className={`pointer-events-none sticky z-20 mb-5 h-12 lg:hidden ${placement.buttonTop}`}
      >
        <button
          ref={openButtonRef}
          type="button"
          aria-label={label}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen(true)}
          className={[
            "pointer-events-auto flex h-12 items-center justify-center overflow-hidden border border-panel-border bg-panel-solid font-semibold shadow-sm transition-[width,border-radius,box-shadow] duration-300 ease-out",
            isCompact ? "w-12 rounded-full shadow-lg" : "w-full rounded-2xl",
          ].join(" ")}
        >
          <span
            aria-hidden="true"
            className={[
              "overflow-hidden whitespace-nowrap transition-all duration-300 ease-out",
              isCompact ? "max-w-0 opacity-0" : "mr-2 max-w-40 opacity-100",
            ].join(" ")}
          >
            {label}
          </span>
          <ArrowRight size={20} aria-hidden="true" className="shrink-0" />
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="backdrop"
              aria-hidden="true"
              className="fixed inset-0 z-[60] bg-black/40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closePanel}
            />

            <motion.div
              key="panel"
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              className="fixed inset-y-0 left-0 z-[61] flex w-[min(20rem,85vw)] flex-col border-r border-panel-border bg-panel-solid shadow-xl lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <div className="flex items-center justify-between border-b border-panel-divider px-4 py-3">
                <p className="font-semibold">On this page</p>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label={`Close ${label.toLowerCase()}`}
                  onClick={closePanel}
                  className="rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              <nav
                aria-label={`${label} menu`}
                className="min-h-0 flex-1 overflow-y-auto p-3"
              >
                {links}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
