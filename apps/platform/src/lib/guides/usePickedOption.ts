import { useSyncExternalStore } from "react";

const CHANGE_EVENT = "guide-option-change";

// Kept outside React, so every block on the page switches together.
const picked = new Map<string, string>();

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** The option picked in a switch, such as the package manager. Remembered on this device. */
export function usePickedOption<T extends string>(
  key: string,
  options: readonly T[],
): [T, (option: T) => void] {
  function read(): T {
    if (!picked.has(key)) {
      let saved: string | null = null;
      try {
        saved = window.localStorage.getItem(key);
      } catch {
        // Storage can be blocked, the first option is used then.
      }
      picked.set(key, saved ?? options[0]);
    }
    return options.find((option) => option === picked.get(key)) ?? options[0];
  }

  function pick(option: T) {
    picked.set(key, option);
    try {
      window.localStorage.setItem(key, option);
    } catch {
      // Still switches, but isn't remembered.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return [useSyncExternalStore(subscribe, read, () => options[0]), pick];
}
