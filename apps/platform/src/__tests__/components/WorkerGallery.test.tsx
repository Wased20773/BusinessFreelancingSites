import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import WorkerGallery from "@/components/ui/WorkerGallery";

jest.mock("@/data/aboutUs", () => ({
  workers: {
    ana: {
      role: "Founder",
      fullName: "Ana Lopez",
      email: "",
      story: [{ heading: "Why", description: "Ana's reason" }],
    },
    sam: {
      role: "Advisor",
      fullName: "Sam Lee",
      email: "sam@example.com",
      story: [{ heading: "Help", description: "Sam's advice" }],
    },
  },
}));

const worker = (name: RegExp) => screen.getByRole("button", { name });

// Motion calls it while measuring heights, and jsdom has no scrollTo.
window.scrollTo = jest.fn();

describe("WorkerGallery", () => {
  beforeEach(() => render(<WorkerGallery />));

  it("shows every worker with no story open", () => {
    expect(worker(/Ana Lopez/)).toHaveAttribute("aria-expanded", "false");
    expect(worker(/Sam Lee/)).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("opens a story, then closes it on a second click", async () => {
    fireEvent.click(worker(/Ana Lopez/));
    expect(screen.getByText("Ana's reason")).toBeInTheDocument();

    fireEvent.click(worker(/Ana Lopez/));
    await waitFor(() =>
      expect(screen.queryByText("Ana's reason")).not.toBeInTheDocument(),
    );
  });

  it("only keeps one story open", async () => {
    fireEvent.click(worker(/Ana Lopez/));
    fireEvent.click(worker(/Sam Lee/));

    expect(screen.getByText("Sam's advice")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByText("Ana's reason")).not.toBeInTheDocument(),
    );
  });
});
