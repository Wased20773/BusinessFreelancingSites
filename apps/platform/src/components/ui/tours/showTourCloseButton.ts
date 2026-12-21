import type { PopoverDOM } from "driver.js";

// lucide-react's X icon, as markup (the pop-up is built by driver.js, not React).
const X_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

/*
 *   Shows an X in the top right of a tour pop-up (driver.js's onPopoverRender),
 *   like the app's other modals. Clicking it skips the rest of the tour.
 *
 *   - This is driver.js's own close button. The tours keep allowClose: false
 *     (so Escape or clicking the dark background can't end the tour by
 *     accident), which only hides the button; clicking it still ends the tour.
 *   - The tour's onDestroyed still runs, so it is saved as seen and won't
 *     start again.
 *   - Styled in globals.css ("Guided tours").
 **/
export function showTourCloseButton(popover: PopoverDOM) {
  const { closeButton } = popover;

  closeButton.innerHTML = X_ICON;
  closeButton.setAttribute("aria-label", "Skip tour");
  closeButton.style.display = "flex";
}
