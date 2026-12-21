import ThemeProvider from "@/components/providers/ThemeProvider";

/*
 * jsdom has no matchMedia, which next-themes uses to read the device's
 * light/dark setting. `prefersDark` sets what the "device" reports.
 */
export function mockDeviceTheme(prefersDark = false) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: query.includes("dark") ? prefersDark : false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }),
  });
}

// Clears the saved choice and the class on <html> between tests.
export function resetTheme() {
  window.localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.style.colorScheme = "";
}

export function withTheme(children: React.ReactNode) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
