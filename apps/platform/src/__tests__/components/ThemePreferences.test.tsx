import { fireEvent, render, screen } from "@testing-library/react";
import ThemePreferences from "@/components/ui/settings/ThemePreferences";
import { mockDeviceTheme, resetTheme, withTheme } from "../helpers/theme";

describe("ThemePreferences", () => {
  beforeEach(() => {
    resetTheme();
    mockDeviceTheme(false);
  });

  it("shows System, Light and Dark with System picked by default", () => {
    render(withTheme(<ThemePreferences />));

    expect(screen.getByRole("heading", { name: "Preferences" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /system/i })).toBeChecked();
    expect(screen.getByRole("radio", { name: /light/i })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: /dark/i })).not.toBeChecked();
  });

  it("follows the device on System", () => {
    mockDeviceTheme(true);
    render(withTheme(<ThemePreferences />));

    expect(document.documentElement).toHaveClass("dark");
  });

  it("applies and saves Dark right away", () => {
    render(withTheme(<ThemePreferences />));

    fireEvent.click(screen.getByRole("radio", { name: /dark/i }));

    expect(screen.getByRole("radio", { name: /dark/i })).toBeChecked();
    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem("theme")).toBe("dark");
  });

  it("picking Light stays light even when the device prefers dark", () => {
    mockDeviceTheme(true);
    render(withTheme(<ThemePreferences />));

    fireEvent.click(screen.getByRole("radio", { name: /light/i }));

    expect(document.documentElement).not.toHaveClass("dark");
    expect(window.localStorage.getItem("theme")).toBe("light");
  });

  it("remembers the saved choice", () => {
    window.localStorage.setItem("theme", "dark");
    render(withTheme(<ThemePreferences />));

    expect(screen.getByRole("radio", { name: /dark/i })).toBeChecked();
    expect(document.documentElement).toHaveClass("dark");
  });
});
