import ItemNamePriceFields from "@/components/ui/items/ItemNamePriceFields";
import { canSubmitItem, readItemFields } from "@/lib/items/readItemFields";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

function Form({ price, savedOptions = 0 }: { price?: number; savedOptions?: number }) {
  const [hasOptions, setHasOptions] = useState(savedOptions > 0);

  return (
    <form aria-label="item">
      <ItemNamePriceFields
        name="Taco"
        price={price}
        hasOptions={hasOptions}
        setHasOptions={setHasOptions}
        savedOptions={savedOptions}
      />
    </form>
  );
}

const form = () => screen.getByRole<HTMLFormElement>("form");
const checkbox = () => screen.getByLabelText("This item has options");
const priceInput = () => screen.getByLabelText(/^Price/);

describe("ItemNamePriceFields", () => {
  it("needs a price without options", () => {
    render(<Form />);

    expect(canSubmitItem(form())).toBe(false);
    expect(readItemFields(form())).toEqual({
      error: "An item price is required.",
    });
  });

  it("hides the price and saves 0 with options, then brings it back", () => {
    render(<Form price={3.5} />);
    fireEvent.click(checkbox());

    expect(priceInput()).not.toBeVisible();
    expect(canSubmitItem(form())).toBe(true);
    expect(readItemFields(form())).toMatchObject({ fields: { price: 0 } });

    fireEvent.click(checkbox());

    expect(priceInput()).toBeVisible();
    expect(readItemFields(form())).toMatchObject({ fields: { price: 3.5 } });
  });

  it("warns that turning options off deletes them, and asks for a price", () => {
    render(<Form price={0} savedOptions={2} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    fireEvent.click(checkbox());

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Saving will delete this item's 2 options.",
    );
    expect(canSubmitItem(form())).toBe(false);
  });

  it("warns when an item still has its own price and options", () => {
    render(<Form price={10} savedOptions={2} />);

    expect(screen.getByRole("alert")).toHaveTextContent("own price of $10.00");
  });
});
