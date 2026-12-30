import { fireEvent, render, screen, within } from "@testing-library/react";
import ApiReference from "@/components/ui/api-reference/ApiReference";
import { PUBLIC_API_ENDPOINTS } from "@/data/apiReference";
import { saveFile } from "@/lib/saveFile";

jest.mock("@/lib/saveFile", () => ({ saveFile: jest.fn() }));

jest.mock("next/headers", () => ({
  headers: async () => new Headers({ host: "localhost:3000" }),
}));

// Its own fetch is not under test here.
jest.mock("@/components/ui/api-reference/DownloadBusinessJsonButton", () => ({
  __esModule: true,
  default: () => <button type="button">Download Business JSON</button>,
}));

// ApiReference is an async Server Component: await it, then render the result.
async function renderReference(businessId?: string) {
  render(await ApiReference({ businessId }));
}

describe("ApiReference", () => {
  // The side menu is on both pages.
  describe.each([
    ["public", undefined],
    ["workspace", "business-123"],
  ])("side menu (%s)", (_, businessId) => {
    beforeEach(() => renderReference(businessId));

    it("links to Getting started, every endpoint, Webhooks, then Errors", () => {
      const sidebar = screen.getByRole("navigation", { name: "On this page" });
      const hrefs = within(sidebar)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href"));

      expect(hrefs).toEqual([
        "#getting-started",
        ...PUBLIC_API_ENDPOINTS.map((endpoint) => `#${endpoint.id}`),
        "#webhooks",
        "#errors",
      ]);
    });

    it("has a section for every link", () => {
      const sidebar = screen.getByRole("navigation", { name: "On this page" });

      for (const link of within(sidebar).getAllByRole("link")) {
        const id = link.getAttribute("href")!.slice(1);
        expect(document.getElementById(id)).toBeInTheDocument();
      }
    });

    it("marks Getting started as the current section at first", () => {
      const sidebar = screen.getByRole("navigation", { name: "On this page" });

      expect(within(sidebar).getByRole("link", { name: "Getting started" })).toHaveAttribute(
        "aria-current",
        "location",
      );
    });
  });

  it("labels each example with the name of the file it downloads", async () => {
    await renderReference();
    const buttons = screen.getAllByText("Download JSON");

    PUBLIC_API_ENDPOINTS.forEach((endpoint, index) => {
      const fileName = `example-${endpoint.id}.json`;

      expect(screen.getByText(fileName)).toBeInTheDocument();
      fireEvent.click(buttons[index]);
      expect(saveFile).toHaveBeenLastCalledWith(expect.any(Blob), fileName);
    });
  });

  describe("public /documentation (no business)", () => {
    beforeEach(() => renderReference());

    it("is titled Documentation", () => {
      expect(screen.getByRole("heading", { level: 1, name: "Documentation" })).toBeInTheDocument();
    });

    it("hides the Download Business JSON button", () => {
      expect(screen.queryByRole("button", { name: "Download Business JSON" })).not.toBeInTheDocument();
    });

    it("sends the API Keys link to login", () => {
      expect(screen.getByRole("link", { name: "API Keys" })).toHaveAttribute("href", "/login");
    });

    it("points rate limits to Pricing instead of a fixed number", () => {
      expect(screen.getByRole("link", { name: "Pricing" })).toHaveAttribute("href", "/#pricing");
      expect(screen.queryByText(/burst of 150/)).not.toBeInTheDocument();
    });

    it("has the small-screen Endpoints button", () => {
      expect(screen.getByRole("button", { name: "Endpoints" })).toBeInTheDocument();
    });
  });

  describe("workspace API Reference (with a business)", () => {
    beforeEach(() => renderReference("business-123"));

    it("is titled API Reference", () => {
      expect(screen.getByRole("heading", { level: 1, name: "API Reference" })).toBeInTheDocument();
    });

    it("shows the Download Business JSON button", () => {
      expect(screen.getByRole("button", { name: "Download Business JSON" })).toBeInTheDocument();
    });

    it("links to the business's API Keys page", () => {
      expect(screen.getByRole("link", { name: "API Keys" })).toHaveAttribute(
        "href",
        "/businesses/business-123/api-keys",
      );
    });

    it("points rate limits to the business's Billing page", () => {
      expect(screen.getByRole("link", { name: "Billing" })).toHaveAttribute(
        "href",
        "/businesses/business-123/billing",
      );
    });
  });
});
