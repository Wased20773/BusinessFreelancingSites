"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/*
 *   Light / dark / system theme for the whole app.
 *
 *   - Adds or removes the `dark` class on <html>, which switches every
 *     color in globals.css from its :root value to its .dark value.
 *   - Saves the user's choice in localStorage ("theme"), per device.
 *   - Writes a tiny script that applies the saved choice before the first
 *     paint, so dark mode users never see a white flash.
 *
 *   See docs/theme-preferences.md.
 **/
export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme
      disableTransitionOnChange
      // React warns in development when it renders a <script> on the client.
      // The script only needs to run from the server's HTML, so it is plain
      // text on the client. (Next.js guide: preventing-flash-before-hydration.)
      scriptProps={{
        type: typeof window === "undefined" ? "text/javascript" : "text/plain",
      }}
    >
      {children}
    </NextThemesProvider>
  );
}
