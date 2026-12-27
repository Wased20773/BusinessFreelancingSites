/*
 *   Reads the item fields from the create/edit item form, or returns an
 *   error message to show.
 **/
export function readItemFields(form: HTMLFormElement):
  | {
      fields: {
        name: string;
        description: string | null;
        containsList: string[];
        calories: number | null;
        price: number;
        isVisible: boolean;
        isAvailable: boolean;
      };
    }
  | { error: string } {
  const formData = new FormData(form);

  const name = formData.get("name");
  const description = formData.get("description");
  const containsList = formData.get("containsList");
  const calories = formData.get("calories");
  const price = formData.get("price");
  const hasOptions = formData.get("hasOptions") !== null;

  const fields = {
    name: typeof name === "string" ? name.trim() : "",
    description:
      typeof description === "string" && description.trim()
        ? description.trim()
        : null,
    // "pepper, salt" → ["Pepper", "Salt"]
    containsList:
      typeof containsList === "string" && containsList.trim()
        ? containsList
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean)
            .map((entry) => entry.charAt(0).toUpperCase() + entry.slice(1))
        : [],
    calories:
      typeof calories === "string" && calories !== "" ? Number(calories) : null,
    // With options, the options have the prices.
    price: hasOptions
      ? 0
      : typeof price === "string" && price !== ""
        ? Number(price)
        : NaN,
    isVisible: formData.get("isVisible") !== null,
    isAvailable: formData.get("isAvailable") !== null,
  };

  if (!fields.name) return { error: "An item name is required." };

  if (Number.isNaN(fields.price))
    return { error: "An item price is required." };

  return { fields };
}

// Whether the form has a name and a price (its own, or from options).
export function canSubmitItem(form: HTMLFormElement): boolean {
  const formData = new FormData(form);
  const name = formData.get("name");
  // Read from the input: it's disabled while the options have the prices.
  const price = form.elements.namedItem("price") as HTMLInputElement | null;

  return (
    typeof name === "string" &&
    name.trim() !== "" &&
    (formData.get("hasOptions") !== null || Boolean(price?.value.trim()))
  );
}
