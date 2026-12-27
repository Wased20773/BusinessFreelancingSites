"use client";

import { ChevronDown } from "lucide-react";
import type { AddOnLinkDraft } from "@/lib/items/optionDrafts";
import type { AddOnGroupJson } from "@/types/types";
import { useState } from "react";

type AddOnPickerProps = {
  // Unique per picker (the item's, or one option's), for input ids.
  idPrefix: string;
  groups: AddOnGroupJson[];
  value: AddOnLinkDraft[];
  onChange: (next: AddOnLinkDraft[]) => void;
  canManage: boolean;
  disabled: boolean;
};

// A fixed height (shorter than a row), so it can't make the row taller.
const priceInputClass =
  "block h-8 w-20 min-w-0 rounded-lg form-input px-2 py-0 text-sm disabled:opacity-50";

/*
 *   Picks which add-ons an item (or one option) offers, group by group.
 *   Each picked add-on has a price box: empty uses the add-on's default.
 *
 *   Hidden groups and add-ons aren't shown, but stay picked: saving keeps
 *   their links, so they come back when they're visible again.
 *
 *   The inputs have no `name`, so they don't mix with the item form's fields.
 **/
export default function AddOnPicker({
  idPrefix,
  groups,
  value,
  onChange,
  canManage,
  disabled,
}: AddOnPickerProps) {
  const visibleGroups = groups
    .filter((group) => group.isVisible)
    .map((group) => ({
      ...group,
      addOns: group.addOns.filter((addOn) => addOn.isVisible),
    }))
    .filter((group) => group.addOns.length > 0);

  const picked = new Map(value.map((link) => [link.addOnId, link]));

  // Every group starts closed, so the form stays short; each header shows
  // how many of its add-ons are picked.
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set());

  function toggleGroup(groupId: string) {
    setOpenGroups((current) => {
      const next = new Set(current);

      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);

      return next;
    });
  }

  function toggleAddOn(addOnId: string, checked: boolean) {
    onChange(
      checked
        ? [...value, { addOnId, price: "" }]
        : value.filter((link) => link.addOnId !== addOnId),
    );
  }

  function setPrice(addOnId: string, price: string) {
    onChange(
      value.map((link) =>
        link.addOnId === addOnId ? { ...link, price } : link,
      ),
    );
  }

  function selectAll(addOnIds: string[]) {
    onChange([
      ...value,
      ...addOnIds
        .filter((addOnId) => !picked.has(addOnId))
        .map((addOnId) => ({ addOnId, price: "" })),
    ]);
  }

  // Clears what's shown. Hidden picks stay, like everywhere else here.
  const visibleIds = new Set(
    visibleGroups.flatMap((group) => group.addOns.map((addOn) => addOn.id)),
  );
  const visiblePickedCount = value.filter((link) =>
    visibleIds.has(link.addOnId),
  ).length;

  function clearAll() {
    onChange(value.filter((link) => !visibleIds.has(link.addOnId)));
  }

  if (visibleGroups.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No add-ons to pick from yet.</p>
    );
  }

  // Read-only: just what's picked, with the price this item charges.
  if (!canManage) {
    const pickedGroups = visibleGroups
      .map((group) => ({
        ...group,
        addOns: group.addOns.filter((addOn) => picked.has(addOn.id)),
      }))
      .filter((group) => group.addOns.length > 0);

    if (pickedGroups.length === 0) {
      return <p className="text-sm text-muted-foreground">No add-ons.</p>;
    }

    return (
      <div className="space-y-3">
        {pickedGroups.map((group) => (
          <div
            key={group.id}
            className="overflow-hidden rounded-lg border border-item-add-on-view-border bg-item-add-on-view"
          >
            <p className="border-b border-item-add-on-view-border px-3 py-2 text-sm font-semibold">
              {group.name}
            </p>
            <ul className="space-y-1 px-3 py-2">
              {group.addOns.map((addOn) => {
                const ownPrice = picked.get(addOn.id)?.price;

                return (
                  <li
                    key={addOn.id}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate">{addOn.name}</span>
                      {!addOn.isAvailable && (
                        <span className="shrink-0 rounded-full bg-status-inactive px-2 py-0.5 text-xs font-medium text-status-inactive-foreground">
                          Unavailable
                        </span>
                      )}
                    </span>
                    <span className="whitespace-nowrap">
                      +${Number(ownPrice || addOn.price).toFixed(2)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{visiblePickedCount} picked</p>
        <button
          type="button"
          onClick={clearAll}
          disabled={disabled || visiblePickedCount === 0}
          className="text-sm font-medium text-danger-zone-title hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline"
        >
          Clear all
        </button>
      </div>

      <div className="divide-y divide-item-add-on-border overflow-hidden rounded-lg border border-item-add-on-border bg-item-add-on">
        {visibleGroups.map((group) => {
          const isOpen = openGroups.has(group.id);
          const panelId = `${idPrefix}-group-${group.id}`;
          const pickedCount = group.addOns.filter((addOn) =>
            picked.has(addOn.id),
          ).length;

          return (
            <div key={group.id}>
              <div className="flex items-center justify-between gap-3 bg-item-add-on-header px-3 py-2">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(group.id)}
                  className="flex min-w-0 items-center gap-2 text-left"
                >
                  <span
                    className={`shrink-0 transition-transform ${isOpen ? "" : "-rotate-90"}`}
                  >
                    <ChevronDown size={16} aria-hidden="true" />
                  </span>
                  <span className="truncate font-medium">
                    {group.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {pickedCount}/{group.addOns.length}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={disabled || pickedCount === group.addOns.length}
                  onClick={() => {
                    selectAll(group.addOns.map((addOn) => addOn.id));
                    setOpenGroups((current) => new Set(current).add(group.id));
                  }}
                  className="shrink-0 text-sm font-medium text-item-add-on-link hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline"
                >
                  Select all
                </button>
              </div>

              {isOpen && (
                <ul id={panelId} className="space-y-1 p-1">
                  {group.addOns.map((addOn) => {
                    const link = picked.get(addOn.id);
                    const checkboxId = `${idPrefix}-add-on-${addOn.id}`;

                    return (
                      <li
                        key={addOn.id}
                        // Same height and no wrapping whether it's picked or
                        // not, so checking a box never moves the rows below.
                        className={`flex h-10 items-center justify-between gap-3 rounded-md px-2 ${
                          link ? "bg-item-add-on-picked" : ""
                        }`}
                      >
                        <label
                          htmlFor={checkboxId}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm"
                        >
                          <input
                            id={checkboxId}
                            type="checkbox"
                            className="size-4 shrink-0 accent-form-button"
                            checked={Boolean(link)}
                            disabled={disabled}
                            onChange={(event) =>
                              toggleAddOn(addOn.id, event.target.checked)
                            }
                          />
                          <span className="truncate">{addOn.name}</span>
                          {!addOn.isAvailable && (
                            <span className="shrink-0 rounded-full bg-status-inactive px-2 py-0.5 text-xs font-medium text-status-inactive-foreground">
                              Unavailable
                            </span>
                          )}
                        </label>

                        {link ? (
                          <span className="flex w-28 shrink-0 items-center justify-end gap-1 text-sm text-muted-foreground">
                            <label htmlFor={`${checkboxId}-price`}>+$</label>
                            <input
                              id={`${checkboxId}-price`}
                              type="number"
                              min="0"
                              step="0.01"
                              className={priceInputClass}
                              // The default shows greyed out; type to set this item's own price.
                              placeholder={Number(addOn.price).toFixed(2)}
                              value={link.price}
                              disabled={disabled}
                              onChange={(event) =>
                                setPrice(addOn.id, event.target.value)
                              }
                            />
                          </span>
                        ) : (
                          <span className="w-28 shrink-0 text-right text-sm text-muted-foreground">
                            +${Number(addOn.price).toFixed(2)}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
