"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import Logo from "../../../public/logo.svg";
import ArrowIcon from "@/components/icons/arrow";
import ChevronIcon from "@/components/icons/chevron";
import BurgerButton from "@/components/icons/burger-button.svg";
import ChevronIconSvg from "@/components/icons/chevron.svg";
import CreateButtonIcon from "@/components/icons/create-button.svg";
import EditIcon from "@/components/icons/edit.svg";
import ExitButtonWhite from "@/components/icons/exit-white.svg";
import Divider from "@/components/layout/Divider";
import LoadingBar from "@/components/ui/LoadingBar";
import { demoBusinessName, demoCategory, type DemoItem } from "@/data/demoMenu";
import "@/components/layout/dashboard/SideBar.css";
import "@/components/layout/dashboard/MobileNavBar.css";

// A demo of the dashboard's menu page for the homepage, not the real thing.
// It is built at the dashboard's real size with the same classes the
// dashboard uses, then shrunk with scale, so it looks like the app and you can
// copy classes straight over when the dashboard changes.
// It scrolls, and everything clickable is a plain button: it reacts to
// hover and clicks but never navigates, and nothing is saved. The reorder
// arrows really reorder the demo items (in this component's state only).
// The demo data lives in src/data/demoMenu.ts.
//
// The real dashboard switches layouts with sm:/md: breakpoints, which follow
// the browser width, not this small box. So each mock section takes a
// `layout` and uses the desktop or mobile classes directly instead.

type Layout = "desktop" | "mobile";

const NAV_LINKS = ["Overview", "Menu", "Location", "Contacts", "Socials"];
const SELECTED_LINK = "Menu";
const ACTIONS = ["Create Item", "Create Subcategory"];

// Click feedback for the demo buttons (a small press).
const PRESS = "cursor-pointer transition active:scale-[0.97]";

/*
 *   Animation timing.
 *   - The demo's frame (browser bar, sidebar) fades and rises in when the
 *     page loads. It can't be clicked until it's fully shown.
 *   - The page area "loads" like the real dashboard: the LoadingBar runs
 *     for LOADING_MS, then the menu page appears with the demo data.
 *   - Then it shows itself off once: it scrolls to the items, "presses" one
 *     item's up arrow, and the item slides up. It stops the moment the
 *     visitor touches, scrolls, or types in the demo, and never runs with the
 *     system "reduce motion" setting on (which also skips the loading).
 **/
const FADE_IN = { delay: 0.3, duration: 0.6 };
const LOADING_MS = 3000; // while the heading types out
const AUTO_DEMO = {
  startAfterMs: 2000, // after the menu page appears, so visitors see it first
  scrollPauseMs: 1000, // time for the demo to scroll to the items
  pressPauseMs: 350, // the arrow's "press" before the item moves
  itemIndex: 1, // which item moves up (the second one, Cappuccino)
};
const MOVE = { duration: 350, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };
const HIGHLIGHT = "rgb(207 250 254)"; // Tailwind cyan-100

export function MenuMiniInterface() {
  const prefersReducedMotion = useReducedMotion();
  // inert until the fade-in ends: while it's see-through it can't be clicked
  // or tabbed into.
  const [isShown, setIsShown] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const showPage = !isLoading || Boolean(prefersReducedMotion);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), LOADING_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // What the page area shows: the app's LoadingBar, then the menu page.
  const page = (layout: Layout) =>
    showPage ? <MockMenuPage layout={layout} /> : <LoadingBar />;

  return (
    <motion.div
      role="group"
      aria-label="Demo of the dashboard's menu page. Nothing here is saved."
      className="mx-auto w-fit"
      data-demo-root
      inert={!isShown}
      // MotionProvider skips the rise (keeps the fade) for "reduce motion".
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...FADE_IN, ease: "easeOut" }}
      onAnimationComplete={() => setIsShown(true)}
    >
      {/* Browser bar: colors from the Demo Browser group in globals.css */}
      <div className="w-[280px] md:w-[550px] bg-demo-browser-frame grid grid-cols-[auto_minmax(0,1fr)] items-center border border-b-[0] rounded-t-lg">
        {/* Browser Actions (minimize, enlarge, close) */}
        <div className="flex gap-1 ml-2">
          <div className="size-3 bg-red-500 rounded-full cursor-pointer"></div>
          <div className="size-3 bg-amber-500 rounded-full cursor-pointer"></div>
          <div className="size-3 bg-green-500 rounded-full cursor-pointer"></div>
        </div>

        {/* Tabs */}
        <div className="ml-2 w-fit px-1 py-0.5 rounded-t-sm bg-demo-browser-toolbar text-demo-browser-foreground">
          Menu
        </div>

        {/* URL Section */}
        <div className="col-span-2 min-w-0 border-t border-demo-browser-border bg-demo-browser-toolbar px-2">
          <div className="bg-demo-browser-url my-0.75 px-2 rounded-full overflow-x-auto whitespace-nowrap">
            <span className="text-demo-browser-muted-foreground">https://</span>
            <span className="text-demo-browser-foreground">business-platform.com</span>
            <span className="text-demo-browser-muted-foreground">/menu/hot-drinks</span>
          </div>
        </div>
      </div>

      {/* Desktop: 1000×560 shrunk to 550×308 */}
      <div className="hidden md:block w-[550px] h-[308px] overflow-hidden rounded-b-lg border border-t-[0] border-gray-300 shadow-lg bg-white">
        <div className="w-[1000px] h-[560px] origin-top-left scale-[0.55] grid grid-cols-[250px_minmax(0,1fr)]">
          <MockSideBar />
          <div
            className="relative min-w-0 min-h-0 overflow-y-auto"
            data-demo-scroll
            aria-busy={!showPage}
          >
            {page("desktop")}
          </div>
        </div>
      </div>

      {/* Mobile: 400×560 shrunk to 280×392 (fits a 320px-wide phone) */}
      <div className="md:hidden w-[280px] h-[392px] overflow-hidden rounded-b-lg border border-t-[0] border-gray-300 shadow-lg bg-white">
        <div className="w-[400px] h-[560px] origin-top-left scale-[0.7] grid grid-rows-[auto_minmax(0,1fr)]">
          <MockMobileNavBar />
          <div
            className="relative min-h-0 overflow-y-auto"
            data-demo-scroll
            aria-busy={!showPage}
          >
            {page("mobile")}
          </div>
        </div>
      </div>

      <p className="text-sm text-center text-stone-500 mt-3">
        Try it: this demo is interactable!
      </p>
    </motion.div>
  );
}

// Copy of SideBar (dashboard variant).
function MockSideBar() {
  return (
    <div className="h-full w-[250px] grid grid-rows-[auto_minmax(0,1fr)_auto] bg-gray-50 border-r-[0.1rem] border-gray-300">
      {/* Client Logo + Name */}
      <div className="p-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1">
        <Image src={Logo} alt="" width={35} height={35} />
        <span className="min-w-0 font-script text-lg text-gray-900 px-2 truncate">
          {demoBusinessName}
        </span>
      </div>

      {/* Navigation Links */}
      <div className="border-t-[0.1rem] border-b-[0.1rem] border-gray-300 min-h-0 p-2">
        <ul className="flex flex-col gap-1">
          {NAV_LINKS.map((name) => (
            <li key={name}>
              <button
                type="button"
                className={[
                  "sidebar-nav-links",
                  PRESS,
                  name === SELECTED_LINK && "selected",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Go Back */}
      <div className="min-w-0 w-fit flex flex-col gap-3 p-2">
        <button
          type="button"
          className={`flex items-center gap-2 px-2 ${PRESS}`}
        >
          <ArrowIcon direction="left" size={20} />
          <span>Go Back to Workspace</span>
        </button>
      </div>
    </div>
  );
}

// Copy of MobileNavBar (dashboard variant): the top bar plus the panel the
// burger button slides in. The panel is absolute, so it covers the nearest
// transformed ancestor (the scaled 400×560 box), and the outer box's
// overflow-hidden hides it while it sits off to the left.
function MockMobileNavBar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex justify-between items-center gap-1 border-b border-gray-300 bg-gray-50 p-2">
      <button
        type="button"
        aria-label="Open dashboard navigation (demo)"
        aria-expanded={isOpen}
        className={`w-[50px] h-[50px] flex justify-center items-center ${PRESS}`}
        onClick={() => setIsOpen(true)}
      >
        <Image src={BurgerButton} alt="" width={50} height={50} />
      </button>

      <div className="flex flex-row items-center gap-3">
        <span className="font-script text-lg text-gray-900">
          {demoBusinessName}
        </span>
        <Image src={Logo} alt="" width={50} height={50} />
      </div>

      {/* Slides in after clicking the burger button. inert keeps its buttons
          out of the tab order while it's hidden. */}
      <div
        className={["mobile-nav-group z-20", isOpen && "open-nav"]
          .filter(Boolean)
          .join(" ")}
        // The real panel is 100dvh tall (the whole screen); here it should
        // only fill the demo box.
        style={{ height: "100%" }}
        inert={!isOpen}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-3 gap-3">
          <div className="flex flex-row items-center gap-3">
            <Image src={Logo} alt="" width={50} height={50} />
            <span className="font-script text-lg text-gray-100">
              {demoBusinessName}
            </span>
          </div>

          <button
            type="button"
            aria-label="Close dashboard navigation (demo)"
            aria-expanded={isOpen}
            className={PRESS}
            onClick={() => setIsOpen(false)}
          >
            <Image src={ExitButtonWhite} alt="" width={50} height={50} />
          </button>
        </div>

        {/* Navigation */}
        <div className="min-h-0 overflow-y-auto border-b border-gray-500">
          <ul>
            {NAV_LINKS.map((name) => (
              <li key={name} className="border-t border-gray-300">
                <button
                  type="button"
                  className={[
                    "mobile-nav-link w-full text-left cursor-pointer",
                    name === SELECTED_LINK && "selected",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => setIsOpen(false)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Go Back */}
        <div className="p-3">
          <button
            type="button"
            className={`w-full flex items-center justify-center gap-2 px-2 py-2 ${PRESS}`}
            onClick={() => setIsOpen(false)}
          >
            <ArrowIcon direction="left" size={20} theme="dark" />
            <span className="text-gray-300">Go Back to Workspace</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Copy of the category page: PageHeading, the actions box (ActionItem rows),
// CategoryInfo, ItemsList and CategoriesList (subcategories).
function MockMenuPage({ layout }: { layout: Layout }) {
  return (
    <div className="relative max-w-[1000px] mx-auto">
      {/* Sticky, like PageHeading, so it stays put while the demo scrolls */}
      <div
        className="z-10 w-full sticky top-0 bg-white shadow-lg shadow-white px-5 pt-5"
        data-demo-sticky
      >
        <button type="button" className={`flex items-center gap-3 ${PRESS}`}>
          <ArrowIcon direction="left" size={50} />
          {/* Same look as the global h1, without adding a second h1 to the homepage */}
          <span className="truncate text-4xl font-bold tracking-tight">
            Go Back
          </span>
        </button>
      </div>

      <div className="mt-6 space-y-5 p-5 pt-0">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
          {ACTIONS.map((label, index) => (
            <div key={label}>
              {index > 0 && <Divider />}
              <button
                type="button"
                className={`w-full flex justify-between items-center ${PRESS}`}
              >
                <div className="flex flex-row items-center gap-3">
                  <Image src={CreateButtonIcon} alt="" width={30} height={30} />
                  <p>{label}</p>
                </div>
                <Image src={ChevronIconSvg} alt="" width={20} height={20} />
              </button>
            </div>
          ))}
        </div>

        <MockCategoryInfo layout={layout} />
        <MockItemsList layout={layout} />
        <MockSubcategories layout={layout} />
      </div>
    </div>
  );
}

// Classes the real sections get from sm: (true for the desktop mock only).
function sectionPadding(layout: Layout) {
  return layout === "desktop" ? "px-6" : "px-5";
}

// Copy of the card header every section uses (an h2 in the real page).
function MockSectionHeader({
  layout,
  title,
  children,
}: {
  layout: Layout;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 border-b border-gray-300 py-4 ${sectionPadding(layout)}`}
    >
      <span className="text-lg font-semibold text-gray-900">{title}</span>
      {children}
    </div>
  );
}

// Copy of CategoryInfo (with edit access).
function MockCategoryInfo({ layout }: { layout: Layout }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <MockSectionHeader layout={layout} title="Category Information">
        <button
          type="button"
          aria-label="Edit category information (demo)"
          className={`flex size-12 shrink-0 items-center justify-center rounded-lg border border-gray-200 transition-colors hover:border-blue-300 hover:bg-blue-50 ${PRESS}`}
        >
          <Image src={EditIcon} alt="" width={30} height={30} />
        </button>
      </MockSectionHeader>

      <dl
        className={`grid gap-x-6 gap-y-4 py-5 text-sm ${sectionPadding(layout)} ${layout === "desktop" ? "grid-cols-2" : ""}`}
      >
        <div>
          <dt className="font-medium text-gray-600">Name</dt>
          <dd className="mt-1 break-words text-gray-900">
            {demoCategory.name}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-gray-600">Order</dt>
          <dd className="mt-1 text-gray-900">{demoCategory.order}</dd>
        </div>

        <div className={layout === "desktop" ? "col-span-2" : ""}>
          <dt className="font-medium text-gray-600">Description</dt>
          <dd className="mt-1 whitespace-pre-wrap text-gray-900">
            {demoCategory.description || "No description"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-gray-600">Visible</dt>
          <dd className="mt-1 text-gray-900">
            {demoCategory.isVisible ? "Yes" : "No"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

// Copy of ReorderControls. These work: they move the demo item up or down.
function MockReorderControls({
  name,
  isFirst,
  isLast,
  onMove,
}: {
  name: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: "up" | "down") => void;
}) {
  // A <form autoComplete="off"> (not a div) stops Firefox restoring the
  // buttons' disabled state on reload (e.g. after a reorder), which made the
  // page differ from what React expected (a hydration mismatch). Buttons
  // can't take autoComplete themselves. Both are type="button", so the form
  // never submits.
  return (
    <form autoComplete="off" className="w-fit flex flex-col gap-1">
      <button
        type="button"
        aria-label={`Move ${name} up`}
        data-move="up"
        className="bg-gray-400 px-3 py-1 rounded-t-xl cursor-pointer transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        disabled={isFirst}
        onClick={() => onMove("up")}
      >
        <ChevronIcon direction="up" size={20} />
      </button>
      <button
        type="button"
        aria-label={`Move ${name} down`}
        data-move="down"
        className="bg-gray-300 px-3 py-1 rounded-b-xl cursor-pointer transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        disabled={isLast}
        onClick={() => onMove("down")}
      >
        <ChevronIcon direction="down" size={20} />
      </button>
    </form>
  );
}

// Slides a row up or down by `distance` demo pixels and holds it there
// (fill: forwards) until the caller cancels the animation.
function slide(element: HTMLElement, distance: number): Animation {
  return element.animate(
    [
      { transform: "translateY(0)" },
      { transform: `translateY(${distance}px)` },
    ],
    { ...MOVE, fill: "forwards" },
  );
}

// Copy of ItemsList (with edit access): a list on mobile, a table on desktop.
function MockItemsList({ layout }: { layout: Layout }) {
  const [items, setItems] = useState<DemoItem[]>(demoCategory.items);
  const prefersReducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLDivElement>(null);
  // Each row's element (<tr> or <li>), by item name, for the slide animation.
  const rowRefs = useRef(new Map<string, HTMLElement>());
  // A move is sliding; ignore clicks until it's done.
  const isMoving = useRef(false);

  function rowRef(name: string) {
    return (element: HTMLElement | null) => {
      if (element) rowRefs.current.set(name, element);
      else rowRefs.current.delete(name);
    };
  }

  /*
   *   Swap with the neighbour and renumber, like the real reorder does.
   *
   *   The two rows slide past each other first, then the order updates.
   *   Motion's `layout` can't do this here: the demo is shrunk with CSS
   *   scale, and layout animations measure in screen pixels, so rows would
   *   slide the wrong distance and jump. offsetTop and offsetHeight are in
   *   the demo's own (unscaled) pixels, so the slide lines up exactly.
   **/
  async function moveItem(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= items.length || isMoving.current) return;

    const moved = items[index];
    const commit = () => {
      const next = [...items];
      [next[index], next[target]] = [next[target], next[index]];
      // flushSync: the rows are in their new spots before the slide is
      // removed below, so nothing flickers back for a frame.
      flushSync(() =>
        setItems(next.map((item, i) => ({ ...item, order: i + 1 }))),
      );
    };

    const movedRow = rowRefs.current.get(moved.name);
    const otherRow = rowRefs.current.get(items[target].name);

    if (prefersReducedMotion || !movedRow || !otherRow) {
      commit();
      highlightRow(moved.name);
      return;
    }

    isMoving.current = true;

    const [upper, lower] =
      movedRow.offsetTop < otherRow.offsetTop
        ? [movedRow, otherRow]
        : [otherRow, movedRow];
    // The upper row ends where the lower one ends; the lower takes its top.
    const upperShift =
      lower.offsetTop +
      lower.offsetHeight -
      upper.offsetHeight -
      upper.offsetTop;
    const lowerShift = upper.offsetTop - lower.offsetTop;

    const slides = [slide(upper, upperShift), slide(lower, lowerShift)];

    try {
      await Promise.all(slides.map((animation) => animation.finished));
      commit();
    } finally {
      slides.forEach((animation) => animation.cancel());
      isMoving.current = false;
    }

    highlightRow(moved.name);
  }

  // Briefly tints a row so the eye follows the item that moved.
  function highlightRow(name: string) {
    rowRefs.current
      .get(name)
      ?.animate(
        [{ backgroundColor: HIGHLIGHT }, { backgroundColor: "transparent" }],
        { duration: 1200, easing: "ease-out" },
      );
  }

  // The latest moveItem, for the one-time demo below (which runs once and
  // would otherwise keep the first render's items).
  const moveItemRef = useRef(moveItem);
  useEffect(() => {
    moveItemRef.current = moveItem;
  });

  /*
   *   The one-time demo: scroll to the items, "press" the second item's up
   *   arrow, and move it to the top. Visitors see the demo is real and
   *   clickable without being told.
   **/
  useEffect(() => {
    const section = sectionRef.current;

    // Both the desktop and the mobile demo are rendered; only the visible
    // one (not inside display: none) runs it.
    if (
      prefersReducedMotion ||
      !section ||
      section.getClientRects().length === 0
    ) {
      return;
    }

    const root = section.closest<HTMLElement>("[data-demo-root]");
    const scroller = section.closest<HTMLElement>("[data-demo-scroll]");
    if (!root || !scroller) return;

    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) =>
        timers.push(window.setTimeout(resolve, ms)),
      );

    // The visitor takes over as soon as they interact with the demo.
    const STOP_EVENTS = ["pointerdown", "wheel", "touchstart", "keydown"];
    const stop = () => {
      cancelled = true;
    };
    STOP_EVENTS.forEach((type) =>
      root.addEventListener(type, stop, { passive: true }),
    );

    async function run() {
      await wait(AUTO_DEMO.startAfterMs);
      if (cancelled || !section || !scroller) return;

      // Scroll the demo (never the page) so the items sit just under the
      // sticky "Go Back" header. Screen distances are divided by the demo's
      // scale to get its own pixels.
      const scale =
        scroller.getBoundingClientRect().height / scroller.offsetHeight;
      const stickyHeight =
        scroller.querySelector<HTMLElement>("[data-demo-sticky]")
          ?.offsetHeight ?? 0;
      const sectionTop =
        scroller.scrollTop +
        (section.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top) /
          scale;
      scroller.scrollTo({
        top: sectionTop - stickyHeight - 16,
        behavior: "smooth",
      });

      await wait(AUTO_DEMO.scrollPauseMs);
      if (cancelled) return;

      // "Press" the up arrow: a quick squeeze with a ring around it.
      const name = demoCategory.items[AUTO_DEMO.itemIndex]?.name;
      const button = name
        ? rowRefs.current
            .get(name)
            ?.querySelector<HTMLElement>('[data-move="up"]')
        : null;
      button?.animate(
        [
          { transform: "scale(1)", boxShadow: "0 0 0 0 rgb(34 211 238)" },
          { transform: "scale(0.85)", boxShadow: "0 0 0 4px rgb(34 211 238)" },
          { transform: "scale(1)", boxShadow: "0 0 0 0 rgb(34 211 238)" },
        ],
        { duration: 400, easing: "ease-out" },
      );

      await wait(AUTO_DEMO.pressPauseMs);
      if (cancelled) return;

      void moveItemRef.current(AUTO_DEMO.itemIndex, "up");
    }

    void run();

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      STOP_EVENTS.forEach((type) => root.removeEventListener(type, stop));
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={sectionRef}
      className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
    >
      <MockSectionHeader layout={layout} title="Items" />

      {items.length === 0 ? (
        <p className={`p-5 text-sm text-gray-600 ${sectionPadding(layout)}`}>
          This category has no items
        </p>
      ) : layout === "mobile" ? (
        <ul className="divide-y divide-gray-200">
          {items.map((item, idx) => (
            <li key={item.name} ref={rowRef(item.name)}>
              <div className="flex min-w-0 items-center gap-3 px-3 py-2">
                <MockReorderControls
                  name={item.name}
                  isFirst={idx === 0}
                  isLast={idx === items.length - 1}
                  onMove={(direction) => void moveItem(idx, direction)}
                />

                <button
                  type="button"
                  aria-label={`Edit ${item.name} (demo)`}
                  className={`flex min-w-0 flex-1 items-center gap-2 text-left ${PRESS}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {item.name}
                    </p>
                    <p className="truncate text-sm text-gray-700">
                      {item.price}
                    </p>
                    <p className="truncate text-xs text-gray-600">
                      Order: {item.order}
                    </p>
                  </div>

                  <span className="shrink-0 text-gray-600">
                    <Image src={EditIcon} alt="" width={30} height={30} />
                  </span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-300 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <th className="px-3 py-2 font-semibold">Item</th>
              <th className="px-3 py-2 font-semibold">Price</th>
              <th className="px-3 py-2 font-semibold">Order</th>
              <th className="px-3 py-2 font-semibold">Reorder</th>
              <th className="w-12 px-3 py-2" />
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {items.map((item, idx) => (
              <tr key={item.name} ref={rowRef(item.name)}>
                <th className="px-3 py-2 font-medium text-gray-900">
                  {item.name}
                </th>
                <td className="px-3 py-2 text-gray-700">{item.price}</td>
                <td className="px-3 py-2 text-gray-600">{item.order}</td>
                <td className="px-3 py-2">
                  <MockReorderControls
                    name={item.name}
                    isFirst={idx === 0}
                    isLast={idx === items.length - 1}
                    onMove={(direction) => void moveItem(idx, direction)}
                  />
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    aria-label={`Edit ${item.name} (demo)`}
                    className={`flex size-10 items-center justify-center rounded-lg text-gray-600 transition-colors hover:bg-blue-50 ${PRESS}`}
                  >
                    <Image src={EditIcon} alt="" width={30} height={30} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// Copy of CategoriesList's empty state (type="subcategory").
// demoCategory.subcategories is left empty on purpose.
function MockSubcategories({ layout }: { layout: Layout }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <MockSectionHeader layout={layout} title="Subcategories" />

      <div className={`p-5 ${sectionPadding(layout)}`}>
        <p className="font-semibold text-gray-900">You have no subcategories</p>
        <p className="mt-1 text-sm text-gray-600">
          Create a subcategory to start organizing the items shown on your
          website.
        </p>
      </div>
    </div>
  );
}
