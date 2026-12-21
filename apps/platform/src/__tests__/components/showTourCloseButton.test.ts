import type { PopoverDOM } from "driver.js";
import { showTourCloseButton } from "@/components/ui/tours/showTourCloseButton";

function renderCloseButton() {
  const closeButton = document.createElement("button");
  // driver.js hides it when allowClose is false.
  closeButton.style.display = "none";
  closeButton.innerHTML = "&times;";

  showTourCloseButton({ closeButton } as PopoverDOM);

  return closeButton;
}

describe("showTourCloseButton", () => {
  it("shows the close button even though the tour has allowClose: false", () => {
    expect(renderCloseButton().style.display).toBe("flex");
  });

  it("labels it as skipping the tour", () => {
    expect(renderCloseButton()).toHaveAccessibleName("Skip tour");
  });

  it("uses an X icon instead of the × character", () => {
    const closeButton = renderCloseButton();

    expect(closeButton.querySelector("svg")).not.toBeNull();
    expect(closeButton).not.toHaveTextContent("×");
  });
});

describe("tour X with the real driver.js", () => {
  // driver.js ships an ES module; load it the same way jest loads the app.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { driver } = require("driver.js") as typeof import("driver.js");

  // driver.js records the active step on the next animation frame.
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("skips the rest of the tour and still runs onDestroyed", () => {
    const onDestroyed = jest.fn();
    const tour = driver({
      animate: false,
      allowClose: false,
      onPopoverRender: showTourCloseButton,
      steps: [
        { popover: { title: "First" } },
        { popover: { title: "Second" } },
      ],
      onDestroyed,
    });

    tour.drive();
    // Let the step finish showing, as it has by the time a person clicks.
    jest.advanceTimersByTime(100);

    const closeButton = document.querySelector<HTMLButtonElement>(
      ".driver-popover-close-btn",
    );
    expect(closeButton).toHaveAccessibleName("Skip tour");

    closeButton?.click();

    expect(tour.isActive()).toBe(false);
    expect(onDestroyed).toHaveBeenCalledTimes(1);
    expect(document.querySelector(".driver-popover")).not.toBeInTheDocument();
  });
});
