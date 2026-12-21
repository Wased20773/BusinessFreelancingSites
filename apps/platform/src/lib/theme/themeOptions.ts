import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";

/*
 *   The three theme choices, shared by the homepage nav menu and the
 *   Preferences area in Settings → Account.
 *
 *   `value` is what next-themes saves in localStorage under "theme".
 *   See docs/theme-preferences.md.
 **/
export type ThemeChoice = "system" | "light" | "dark";

export type ThemeOption = {
  value: ThemeChoice;
  label: string;
  description: string;
  icon: LucideIcon;
};

export const themeOptions: ThemeOption[] = [
  {
    value: "system",
    label: "System",
    description: "Match this device's setting.",
    icon: Monitor,
  },
  {
    value: "light",
    label: "Light",
    description: "Always use the light theme.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Always use the dark theme.",
    icon: Moon,
  },
];

// The saved choice, or System when nothing (or something unknown) is saved.
export function getThemeOption(theme: string | undefined): ThemeOption {
  return themeOptions.find((option) => option.value === theme) ?? themeOptions[0];
}
