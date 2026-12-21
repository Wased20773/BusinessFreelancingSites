"use client";

import { useTheme } from "next-themes";
import { themeOptions } from "@/lib/theme/themeOptions";
import { useHasMounted } from "@/lib/theme/useHasMounted";

/*
 *   Preferences area on Settings → Account.
 *
 *   - Three radio buttons: System, Light, Dark.
 *   - A column on small screens, a row from `sm` up.
 *   - Picking one applies it right away. It is saved in this browser only,
 *     so there is no Save button and nothing is sent to the server.
 *
 *   See docs/theme-preferences.md.
 **/
export default function ThemePreferences() {
  const { theme, setTheme } = useTheme();
  const hasMounted = useHasMounted();

  return (
    <section
      aria-labelledby="preferences-heading"
      className="mt-5 rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6"
    >
      <h2 id="preferences-heading" className="text-lg font-semibold">
        Preferences
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        These settings are saved on this device only.
      </p>

      <fieldset className="mt-5">
        <legend className="text-base font-semibold">Theme</legend>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose how Business Platform looks on this device.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          {themeOptions.map(({ value, label, description, icon: Icon }) => (
            <label
              key={value}
              className="flex flex-1 cursor-pointer items-start gap-3 rounded-xl border border-panel-border p-4 transition-colors hover:bg-muted has-checked:border-form-button has-checked:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-input-focus-ring"
            >
              <input
                type="radio"
                name="theme"
                value={value}
                // Unknown until the page loads in the browser (see useHasMounted).
                checked={hasMounted && theme === value}
                onChange={() => setTheme(value)}
                className="mt-1 size-4 shrink-0 accent-form-button focus:outline-none"
              />
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-medium">
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
