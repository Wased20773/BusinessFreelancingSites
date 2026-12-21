import { render, waitFor } from "@testing-library/react";
import type { Config } from "driver.js";
import WorkspaceTour from "@/components/ui/tours/WorkspaceTour";
import DashboardTour from "@/components/ui/tours/DashboardTour";

const update = jest.fn();

/*
 * What useSession() hands out on the current render. The real update()
 * changes every time the session finishes loading, and the copy from the
 * first render (still loading) does nothing.
 */
let currentUpdate: jest.Mock = update;

jest.mock("next-auth/react", () => ({
  useSession: () => ({ update: currentUpdate }),
}));

// Capture each tour's config instead of running driver.js.
let tourConfig: Config | undefined;

jest.mock("driver.js", () => ({
  driver: (config: Config) => {
    tourConfig = config;
    return {
      drive: jest.fn(),
      isActive: () => false,
      getActiveIndex: () => undefined,
      moveTo: jest.fn(),
      moveNext: jest.fn(),
      movePrevious: jest.fn(),
    };
  },
}));

const tours = [
  { name: "workspace", Tour: WorkspaceTour, route: "/api/user/workspace-tour" },
  { name: "dashboard", Tour: DashboardTour, route: "/api/user/dashboard-tour" },
];

describe.each(tours)("$name tour", ({ Tour, route }) => {
  beforeEach(() => {
    tourConfig = undefined;
    currentUpdate = update;
    global.fetch = jest.fn().mockResolvedValue({ ok: true }) as jest.Mock;
  });

  it("does not start once the tour has been seen", () => {
    render(<Tour shouldStartTour={false} openMobileNav={jest.fn()} />);

    expect(tourConfig).toBeUndefined();
  });

  it("saves the version and refreshes the session from the database when it ends", async () => {
    render(<Tour shouldStartTour openMobileNav={jest.fn()} />);

    // Finishing, or skipping with the X, both end here.
    tourConfig?.onDestroyed?.(undefined, {}, {} as never);

    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    expect(global.fetch).toHaveBeenCalledWith(route, { method: "PATCH" });

    // An argument makes update() POST, which runs the jwt callback with
    // trigger "update" (re-reads the tour versions). update() with no
    // argument only re-reads the old cookie, so the tour would show again.
    expect(update.mock.calls[0]).toHaveLength(1);
    expect(update.mock.calls[0][0]).toBeDefined();
  });

  it("uses the latest update(), not the one from while the session was loading", async () => {
    // First render: the session is still loading, so this copy does nothing.
    const staleUpdate = jest.fn();
    currentUpdate = staleUpdate;
    const { rerender } = render(
      <Tour shouldStartTour openMobileNav={jest.fn()} />,
    );

    // The session finishes loading: a new, working update().
    currentUpdate = update;
    rerender(<Tour shouldStartTour openMobileNav={jest.fn()} />);

    tourConfig?.onDestroyed?.(undefined, {}, {} as never);

    await waitFor(() => expect(update).toHaveBeenCalledWith({}));
    expect(staleUpdate).not.toHaveBeenCalled();
  });

  it("does not refresh the session when saving fails", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false }) as jest.Mock;
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
    render(<Tour shouldStartTour openMobileNav={jest.fn()} />);

    tourConfig?.onDestroyed?.(undefined, {}, {} as never);

    await waitFor(() => expect(consoleError).toHaveBeenCalled());
    expect(update).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
