import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ThemeMenu from "@/components/layout/ThemeMenu";
import { mockDeviceTheme, resetTheme, withTheme } from "../helpers/theme";

describe("ThemeMenu", () => {
  beforeEach(() => {
    resetTheme();
    mockDeviceTheme(false);
  });

  it("shows the current choice on the button", () => {
    window.localStorage.setItem("theme", "light");
    render(withTheme(<ThemeMenu />));

    expect(screen.getByRole("button", { name: "Theme: Light" })).toBeInTheDocument();
  });

  it("opens a dropdown with the three choices", () => {
    render(withTheme(<ThemeMenu />));

    const button = screen.getByRole("button", { name: "Theme: System" });
    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "System" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "false");
  });

  it("applies and saves a choice, then closes", async () => {
    render(withTheme(<ThemeMenu />));

    fireEvent.click(screen.getByRole("button", { name: "Theme: System" }));
    fireEvent.click(screen.getByRole("button", { name: "Dark" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem("theme")).toBe("dark");
    expect(screen.getByRole("button", { name: "Theme: Dark" })).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByRole("list", { name: "Theme" })).not.toBeInTheDocument(),
    );
  });

  it("closes on Escape", () => {
    render(withTheme(<ThemeMenu />));

    const button = screen.getByRole("button", { name: "Theme: System" });
    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "Escape" });

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });
});
