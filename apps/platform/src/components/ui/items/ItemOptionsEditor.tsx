"use client";

import { newOptionDraft, type OptionDraft } from "@/lib/items/optionDrafts";
import { Plus, Trash2 } from "lucide-react";
import {
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import ChevronIcon from "@/components/icons/chevron";
import ReorderControls from "../controls/ReorderControls";
import { AnimatePresence, motion } from "motion/react";
import { listRowMotion } from "@/components/motion/listMotion";
import RequiredField from "../RequiredField";

type ItemOptionsEditorProps = {
  canManage: boolean;
  drafts: OptionDraft[];
  setDrafts: Dispatch<SetStateAction<OptionDraft[]>>;
  disabled: boolean;
  // Shown inside each option's card: its add-on picker, when the item's
  // add-ons vary by option.
  renderOptionExtras?: (draft: OptionDraft) => ReactNode;
};

const inputClass =
  "mt-1 block w-full min-w-0 rounded-lg form-input px-3 py-2 disabled:opacity-50";

/*
 *   The item's options, edited in place. Nothing here is saved on its own:
 *   the list is sent with the item when the item form is saved.
 *
 *   The inputs have no `name`: they live inside the item's <form>, and
 *   name="name" / name="price" would clash with the item's own fields.
 **/
export default function ItemOptionsEditor({
  canManage,
  drafts,
  setDrafts,
  disabled,
  renderOptionExtras,
}: ItemOptionsEditorProps) {
  // The list folds closed like the Add-ons groups. Drafts live in the
  // page, so folding never loses what was typed.
  const [isOpen, setIsOpen] = useState(false);

  function updateDraft(key: string, changes: Partial<OptionDraft>) {
    setDrafts((current) =>
      current.map((draft) =>
        draft.key === key ? { ...draft, ...changes } : draft,
      ),
    );
  }

  function removeDraft(key: string) {
    setDrafts((current) => current.filter((draft) => draft.key !== key));
  }

  async function moveDraft(key: string, direction: "up" | "down") {
    setDrafts((current) => {
      const index = current.findIndex((draft) => draft.key === key);
      const target = direction === "up" ? index - 1 : index + 1;

      if (index < 0 || target < 0 || target >= current.length) return current;

      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];

      return next;
    });
  }

  return (
    <section aria-labelledby="item-options-heading">
      {/* Accordion pattern: the toggle button sits inside the heading. */}
      <h2
        id="item-options-heading"
        className="text-base font-semibold"
      >
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="item-options-panel"
          onClick={() => setIsOpen((open) => !open)}
          className="flex items-center gap-2 text-left"
        >
          <span
            className={`shrink-0 transition-transform ${isOpen ? "" : "-rotate-90"}`}
          >
            <ChevronIcon direction="down" size={25} />
          </span>
          Options
          <span className="text-sm font-normal text-muted-foreground">
            ({drafts.length})
          </span>
        </button>
      </h2>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="item-options-panel"
            key="options-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-1 space-y-1 text-sm leading-6 text-muted-foreground">
              <p>
                Variations of the item, each with its own price. For example,
                different sizes. For extras like toppings, use Add-ons below.
              </p>
              <p>
                If the item has a price, option prices are added to it. If the
                item is $0.00, the option price is used instead.
              </p>
              {canManage && (
                <p className="font-medium">
                  Options are saved together with the item.
                </p>
              )}
            </div>

            {drafts.length === 0 && (
              <p className="mt-4 text-sm text-muted-foreground">
                {canManage ? "No options yet." : "This item has no options."}
              </p>
            )}

            {/* Read-only list for members who can't edit the item. */}
            {!canManage && drafts.length > 0 && (
              <ul className="mt-4 divide-y divide-form-border">
                {drafts.map((draft, index) => (
                  <motion.li
                    key={draft.key}
                    {...listRowMotion(index)}
                    className="flex flex-wrap items-center justify-between gap-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {draft.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {draft.isAvailable ? "Available" : "Unavailable"}
                      </p>
                    </div>
                    <p className="text-sm font-medium whitespace-nowrap">
                      ${Number(draft.price).toFixed(2)}
                    </p>
                    {renderOptionExtras && (
                      <div className="basis-full">
                        {renderOptionExtras(draft)}
                      </div>
                    )}
                  </motion.li>
                ))}
              </ul>
            )}

            {canManage && drafts.length > 0 && (
              <ol className="mt-4 space-y-3 rounded-md border border-form-border p-2">
                {drafts.map((draft, index) => (
                  <motion.li
                    key={draft.key}
                    // Saved options come in one after another; one just added shows straight away.
                    {...listRowMotion(draft.id ? index : 0)}
                    className={`p-3 mb-0${drafts.at(-1) !== draft && " border-b"}`}
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-3">
                      <div className="min-w-0">
                        <label
                          htmlFor={`option-name-${draft.key}`}
                          className="text-sm font-medium"
                        >
                          Name
                          <RequiredField />
                        </label>
                        <input
                          id={`option-name-${draft.key}`}
                          type="text"
                          className={inputClass}
                          placeholder="Extra Cheese"
                          value={draft.name}
                          disabled={disabled}
                          onChange={(event) =>
                            updateDraft(draft.key, { name: event.target.value })
                          }
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`option-price-${draft.key}`}
                          className="text-sm font-medium"
                        >
                          Price
                          <RequiredField />
                        </label>
                        <input
                          id={`option-price-${draft.key}`}
                          type="number"
                          min="0"
                          step="0.01"
                          className={inputClass}
                          placeholder="1.50"
                          value={draft.price}
                          disabled={disabled}
                          onChange={(event) =>
                            updateDraft(draft.key, {
                              price: event.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <ReorderControls
                          id={draft.key}
                          isProcessing={disabled}
                          isFirst={index === 0}
                          isLast={index === drafts.length - 1}
                          handleMove={moveDraft}
                        />

                        <label
                          htmlFor={`option-available-${draft.key}`}
                          className="flex cursor-pointer items-center gap-2 text-sm"
                        >
                          <input
                            id={`option-available-${draft.key}`}
                            type="checkbox"
                            className="size-4 accent-form-button"
                            checked={draft.isAvailable}
                            disabled={disabled}
                            onChange={(event) =>
                              updateDraft(draft.key, {
                                isAvailable: event.target.checked,
                              })
                            }
                          />
                          Available
                        </label>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeDraft(draft.key)}
                        disabled={disabled}
                        className="inline-flex items-center gap-1 rounded-lg border border-danger-zone-border bg-danger-zone-button px-3 py-1.5 text-sm font-medium text-danger-zone-title opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>

                    {renderOptionExtras && (
                      <div className="mt-3 border-t border-form-border pt-3">
                        {renderOptionExtras(draft)}
                      </div>
                    )}
                  </motion.li>
                ))}
              </ol>
            )}

            {canManage && (
              <button
                type="button"
                onClick={() =>
                  setDrafts((current) => [...current, newOptionDraft()])
                }
                disabled={disabled}
                className="mt-4 inline-flex items-center gap-1 rounded-lg bg-form-button px-3 py-2 text-sm font-medium text-form-button-foreground opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={14} />
                Add option
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
