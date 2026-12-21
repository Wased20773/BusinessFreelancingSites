import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

/*
 *   false on the server and during React's first pass in the browser,
 *   true after that.
 *
 *   The saved theme only exists in the browser, so a control that shows the
 *   active choice waits for this before showing it. Otherwise the server's
 *   HTML and the browser's first pass could disagree.
 **/
export function useHasMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
