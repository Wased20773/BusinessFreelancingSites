import type { Dispatch, SetStateAction } from "react";
import RequiredField from "../RequiredField";

type ItemNamePriceFieldsProps = {
  name?: string;
  // The item's saved price. Left out when creating.
  price?: number;
  hasOptions: boolean;
  setHasOptions: Dispatch<SetStateAction<boolean>>;
  // How many options are saved on the item (0 when creating).
  savedOptions?: number;
};

const inputClass =
  "mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50";

// An item is priced by its own price or by its options, never both.
export default function ItemNamePriceFields({
  name,
  price,
  hasOptions,
  setHasOptions,
  savedOptions = 0,
}: ItemNamePriceFieldsProps) {
  // Saved before options had full prices, so its option prices need a check.
  const hasBothPrices = savedOptions > 0 && Boolean(price);

  return (
    <>
      <div className="grid sm:grid-cols-[1fr_100px] gap-5">
        <div>
          <label htmlFor="item-name" className="font-medium">
            Name
            <RequiredField />
          </label>
          <input
            className={inputClass}
            id="item-name"
            name="name"
            type="text"
            defaultValue={name}
            required
          />
        </div>

        {/* Hidden, not removed, so a typed price comes back when unchecked. */}
        <div hidden={hasOptions}>
          <label htmlFor="item-price" className="font-medium">
            Price
            <RequiredField />
          </label>
          <input
            className={inputClass}
            id="item-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            defaultValue={savedOptions > 0 ? price || "" : price}
            disabled={hasOptions}
            required
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="item-has-options"
          className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium"
        >
          <input
            id="item-has-options"
            name="hasOptions"
            type="checkbox"
            className="size-4 accent-form-button"
            checked={hasOptions}
            onChange={(event) => setHasOptions(event.target.checked)}
          />
          This item has options
        </label>
        <p className="mt-1 text-xs text-muted-foreground">
          {hasOptions
            ? "Each option has its own full price. Add them in Options below."
            : "Turn this on if it comes in versions with their own prices, such as sizes."}
        </p>

        {hasOptions && hasBothPrices && (
          <p role="alert" className="mt-2 text-sm text-danger-zone-title">
            This item also has its own price of ${Number(price).toFixed(2)},
            which is no longer added to its options. Make sure each option has
            its full price before you save.
          </p>
        )}

        {!hasOptions && savedOptions > 0 && (
          <p role="alert" className="mt-2 text-sm text-danger-zone-title">
            Saving will delete this item&apos;s{" "}
            {savedOptions === 1 ? "option" : `${savedOptions} options`}.
          </p>
        )}
      </div>
    </>
  );
}
