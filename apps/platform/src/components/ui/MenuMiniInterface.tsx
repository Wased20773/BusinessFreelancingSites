"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import Logo from "../../../public/logo.svg";
import ArrowIcon from "@/components/icons/arrow";
import ChevronIcon from "@/components/icons/chevron";
import BurgerButton from "@/components/icons/burger-button.svg";
import ChevronIconSvg from "@/components/icons/chevron.svg";
import CreateButtonIcon from "@/components/icons/create-button.svg";
import EditIcon from "@/components/icons/edit.svg";
import ExitButtonWhite from "@/components/icons/exit-white.svg";
import Divider from "@/components/layout/Divider";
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

export function MenuMiniInterface() {
  return (
    <div
      role="group"
      aria-label="Demo of the dashboard's menu page. Nothing here is saved."
      className="mx-auto w-fit"
    >
      <div className="w-[280px] md:w-[550px] bg-slate-600 grid grid-cols-[auto_minmax(0,1fr)] items-center border border-b-[0] rounded-t-lg">
        {/* Browser Actions (minimize, enlarge, close) */}
        <div className="flex gap-1 ml-2">
          <div className="size-3 bg-red-500 rounded-full cursor-pointer"></div>
          <div className="size-3 bg-amber-500 rounded-full cursor-pointer"></div>
          <div className="size-3 bg-green-500 rounded-full cursor-pointer"></div>
        </div>

        {/* Tabs */}
        <div className="ml-2 w-fit px-1 py-0.5 rounded-t-sm bg-slate-800 text-slate-200">
          Menu
        </div>

        {/* URL Section */}
        <div className="col-span-2 min-w-0 border-t border-slate-500 bg-slate-800 px-2">
          <div className="bg-slate-700 my-0.75 px-2 rounded-full overflow-x-auto whitespace-nowrap">
            <span className="text-slate-400">https://</span>
            <span className="text-slate-200">business-platform.com</span>
            <span className="text-slate-400">/menu/hot-drinks</span>
          </div>
        </div>
      </div>

      {/* Desktop: 1000×560 shrunk to 550×308 */}
      <div className="hidden md:block w-[550px] h-[308px] overflow-hidden rounded-b-lg border border-t-[0] border-gray-300 shadow-lg bg-white">
        <div className="w-[1000px] h-[560px] origin-top-left scale-[0.55] grid grid-cols-[250px_minmax(0,1fr)]">
          <MockSideBar />
          <div className="relative min-w-0 min-h-0 overflow-y-auto">
            <MockMenuPage layout="desktop" />
          </div>
        </div>
      </div>

      {/* Mobile: 400×560 shrunk to 280×392 (fits a 320px-wide phone) */}
      <div className="md:hidden w-[280px] h-[392px] overflow-hidden rounded-b-lg border border-t-[0] border-gray-300 shadow-lg bg-white">
        <div className="w-[400px] h-[560px] origin-top-left scale-[0.7] grid grid-rows-[auto_minmax(0,1fr)]">
          <MockMobileNavBar />
          <div className="relative min-h-0 overflow-y-auto">
            <MockMenuPage layout="mobile" />
          </div>
        </div>
      </div>
    </div>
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
      <div className="z-10 w-full sticky top-0 bg-white shadow-lg shadow-white px-5 pt-5">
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
        className="bg-gray-400 px-3 py-1 rounded-t-xl cursor-pointer transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        disabled={isFirst}
        onClick={() => onMove("up")}
      >
        <ChevronIcon direction="up" size={20} />
      </button>
      <button
        type="button"
        aria-label={`Move ${name} down`}
        className="bg-gray-300 px-3 py-1 rounded-b-xl cursor-pointer transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        disabled={isLast}
        onClick={() => onMove("down")}
      >
        <ChevronIcon direction="down" size={20} />
      </button>
    </form>
  );
}

// Copy of ItemsList (with edit access): a list on mobile, a table on desktop.
function MockItemsList({ layout }: { layout: Layout }) {
  const [items, setItems] = useState<DemoItem[]>(demoCategory.items);

  // Swap with the neighbour and renumber, like the real reorder does.
  function moveItem(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;

    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next.map((item, i) => ({ ...item, order: i + 1 })));
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <MockSectionHeader layout={layout} title="Items" />

      {items.length === 0 ? (
        <p className={`p-5 text-sm text-gray-600 ${sectionPadding(layout)}`}>
          This category has no items
        </p>
      ) : layout === "mobile" ? (
        <ul className="divide-y divide-gray-200">
          {items.map((item, idx) => (
            <li key={item.name}>
              <div className="flex min-w-0 items-center gap-3 px-3 py-2">
                <MockReorderControls
                  name={item.name}
                  isFirst={idx === 0}
                  isLast={idx === items.length - 1}
                  onMove={(direction) => moveItem(idx, direction)}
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
              <tr key={item.name}>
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
                    onMove={(direction) => moveItem(idx, direction)}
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
