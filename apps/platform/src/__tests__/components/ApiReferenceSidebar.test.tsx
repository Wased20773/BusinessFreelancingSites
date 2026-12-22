import { act, fireEvent, render, screen, within } from "@testing-library/react";
import ApiReferenceSidebar from "@/components/ui/api-reference/ApiReferenceSidebar";

/*
 * jsdom has no IntersectionObserver. This fake keeps every observer so a test
 * can say which sections are in the "reading" band, or that the Endpoints
 * button's spot has scrolled past.
 */
const observers: FakeIntersectionObserver[] = [];

class FakeIntersectionObserver {
  observed: Element[] = [];

  constructor(public callback: IntersectionObserverCallback) {
    observers.push(this);
  }

  observe(element: Element) {
    this.observed.push(element);
  }

  disconnect() {}
}

// The sections observer watches elements with ids; the button's marker has none.
function report(ids: string[]) {
  for (const observer of observers.filter((o) => o.observed.some((el) => el.id))) {
    observer.callback(
      observer.observed.map(
        (target) => ({ target, isIntersecting: ids.includes(target.id) }) as IntersectionObserverEntry,
      ),
      observer as unknown as IntersectionObserver,
    );
  }
}

// Scrolled past (above the sticky line) or back at the top.
function reportButtonSpot(scrolledPast: boolean) {
  for (const observer of observers.filter((o) => o.observed.some((el) => !el.id))) {
    observer.callback(
      [
        {
          target: observer.observed[0],
          isIntersecting: !scrolledPast,
          boundingClientRect: { top: scrolledPast ? -40 : 200 },
          rootBounds: { top: 12 },
        } as unknown as IntersectionObserverEntry,
      ],
      observer as unknown as IntersectionObserver,
    );
  }
}

const endpoints = [
  { id: "categories", label: "Categories", method: "GET" },
  { id: "category", label: "Category", method: "GET" },
  { id: "menu", label: "Menu", method: "GET" },
];

function renderSidebar() {
  render(
    <>
      <ApiReferenceSidebar
        intro={{ id: "getting-started", label: "Getting started" }}
        endpoints={endpoints}
        outro={{ id: "errors", label: "Errors" }}
        variant="workspace"
      />
      {["getting-started", "categories", "category", "menu", "errors"].map((id) => (
        <section key={id} id={id} />
      ))}
    </>,
  );
}

// The wide-screen side menu's highlighted link.
function currentLink() {
  return within(screen.getByRole("navigation", { name: "On this page" }))
    .getAllByRole("link")
    .find((link) => link.getAttribute("aria-current") === "location");
}

function endpointsButton() {
  return screen.getByRole("button", { name: "Endpoints" });
}

describe("ApiReferenceSidebar", () => {
  beforeEach(() => {
    observers.length = 0;
    jest.useFakeTimers();
    global.IntersectionObserver =
      FakeIntersectionObserver as unknown as typeof IntersectionObserver;
  });

  afterEach(() => jest.useRealTimers());

  it("highlights the first section in the reading band while scrolling", () => {
    renderSidebar();

    act(() => report(["categories", "category"]));

    expect(currentLink()).toHaveTextContent("Categories");
  });

  it("keeps a clicked link highlighted while its jump scrolls", () => {
    renderSidebar();

    fireEvent.click(within(screen.getByRole("navigation", { name: "On this page" })).getByRole("link", { name: /^GET Category$/ }));
    // The jump leaves the end of Categories in the band too.
    act(() => report(["categories", "category"]));

    expect(currentLink()).toHaveTextContent("Category");
    expect(currentLink()).not.toHaveTextContent("Categories");
  });

  it("goes back to tracking once the jump's scroll has ended", () => {
    renderSidebar();

    fireEvent.click(within(screen.getByRole("navigation", { name: "On this page" })).getByRole("link", { name: /^GET Category$/ }));
    act(() => {
      jest.advanceTimersByTime(200);
    });
    // The person scrolls up by themselves.
    act(() => report(["categories"]));

    expect(currentLink()).toHaveTextContent("Categories");
  });

  it("waits while the jump is still scrolling", () => {
    renderSidebar();

    fireEvent.click(within(screen.getByRole("navigation", { name: "On this page" })).getByRole("link", { name: /^GET Category$/ }));
    // Scroll events keep coming for a while (a long jump).
    for (let i = 0; i < 5; i++) {
      act(() => {
        jest.advanceTimersByTime(100);
        // Browsers fire page scrolls at the document.
        fireEvent.scroll(document);
      });
    }
    act(() => report(["categories", "category"]));

    expect(currentLink()).toHaveTextContent("Category");
    expect(currentLink()).not.toHaveTextContent("Categories");
  });

  describe("small screens", () => {
    it("shows the full-width Endpoints button at the top", () => {
      renderSidebar();

      expect(endpointsButton()).toHaveClass("w-full");
      expect(endpointsButton()).toHaveTextContent("Endpoints");
      expect(endpointsButton()).toHaveAttribute("aria-expanded", "false");
    });

    it("shrinks into a circle once scrolled past, and grows back at the top", () => {
      renderSidebar();

      act(() => reportButtonSpot(true));
      expect(endpointsButton()).toHaveClass("w-12", "rounded-full");

      act(() => reportButtonSpot(false));
      expect(endpointsButton()).toHaveClass("w-full");
    });

    it("opens the panel with every link", () => {
      renderSidebar();

      fireEvent.click(endpointsButton());

      const panel = screen.getByRole("dialog", { name: "Endpoints" });
      expect(endpointsButton()).toHaveAttribute("aria-expanded", "true");
      expect(
        within(panel).getAllByRole("link").map((link) => link.getAttribute("href")),
      ).toEqual(["#getting-started", "#categories", "#category", "#menu", "#errors"]);
      expect(within(panel).getByRole("button", { name: "Close endpoints" })).toHaveFocus();
    });

    it("closes the panel and highlights the link when one is picked", () => {
      renderSidebar();

      fireEvent.click(endpointsButton());
      const panel = screen.getByRole("dialog", { name: "Endpoints" });
      fireEvent.click(within(panel).getByRole("link", { name: /^GET Menu$/ }));

      expect(endpointsButton()).toHaveAttribute("aria-expanded", "false");
      expect(currentLink()).toHaveTextContent("Menu");
    });

    it("closes on Escape and hands focus back to the button", () => {
      renderSidebar();

      fireEvent.click(endpointsButton());
      fireEvent.keyDown(document, { key: "Escape" });

      expect(endpointsButton()).toHaveAttribute("aria-expanded", "false");
      expect(endpointsButton()).toHaveFocus();
    });

    it("closes with the X", () => {
      renderSidebar();

      fireEvent.click(endpointsButton());
      fireEvent.click(screen.getByRole("button", { name: "Close endpoints" }));

      expect(endpointsButton()).toHaveAttribute("aria-expanded", "false");
    });
  });
});
