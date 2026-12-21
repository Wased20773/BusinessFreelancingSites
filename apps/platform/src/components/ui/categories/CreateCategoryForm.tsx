import { ChevronDown, ChevronUp } from "lucide-react";
import type { Dispatch, InputEvent, SetStateAction, SubmitEvent } from "react";
import IsSyncedCheckbox from "../IsSyncedCheckbox";
import RequiredField from "../RequiredField";

type CreateCategoryFormProps = {
  handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void>;
  handleFormInput(event: InputEvent<HTMLFormElement>): void;
  isLoading: boolean;
  errorMessage: string | null;
  canSubmit: boolean;
  legend: string;
  isCreating: boolean;
  latestOrder: number;
  isSynced: boolean;
  setIsSynced: Dispatch<SetStateAction<boolean>>;
  hasSyncGroup: boolean;
};

const inputClass =
  "mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50";

export default function CreateCategoryForm({
  legend,
  handleSubmit,
  handleFormInput,
  isLoading,
  canSubmit,
  latestOrder,
  isCreating,
  errorMessage,
  isSynced,
  setIsSynced,
  hasSyncGroup,
}: CreateCategoryFormProps) {
  return (
    <form
      className="overflow-hidden rounded-2xl border border-form-border bg-form-background text-form-foreground shadow-sm"
      onSubmit={handleSubmit}
      onInput={handleFormInput}
    >
      <div className="space-y-6 p-5 sm:p-6">
        <fieldset disabled={isLoading}>
          <legend className="text-base font-semibold">
            {legend}
          </legend>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="category-name"
                className="font-medium"
              >
                Name
                <RequiredField />
              </label>
              <input
                className={inputClass}
                id="category-name"
                name="name"
                type="text"
                required
              />
            </div>

            <div>
              <label
                htmlFor="category-description"
                className="font-medium"
              >
                Description
              </label>
              <textarea
                className={inputClass}
                id="category-description"
                name="description"
                rows={4}
              />
            </div>
          </div>
        </fieldset>

        <div className="border-t border-form-border pt-5">
          <p className="text-sm font-medium">Display Order</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            A lower order appears first on your website. You can reorder{" "}
            {legend === "Category info"
              ? "categories in the categories list"
              : legend === "Subcategory info"
                ? "subcategories in the subcategories list"
                : "entries in their list"}{" "}
            using the{" "}
            <span className="inline-flex items-center align-middle">
              <ChevronUp size={18} aria-hidden="true" />
            </span>{" "}
            and{" "}
            <span className="inline-flex items-center align-middle">
              <ChevronDown size={18} aria-hidden="true" />
            </span>{" "}
            buttons.
          </p>

          <p className="mt-3 inline-flex rounded-lg border border-form-border bg-muted px-3 py-2 text-sm font-medium">
            Display Order: {latestOrder}
          </p>
        </div>

        <IsSyncedCheckbox
          hasSyncGroup={hasSyncGroup}
          htmlFor={`sync-${legend === "Category info" ? "category" : "subcategory"}`}
          inputName={`sync-${legend === "Category info" ? "category" : "subcategory"}`}
          isSynced={isSynced}
          setIsSynced={setIsSynced}
          isSaving={isCreating}
          description={`All locations will get their own version of this ${legend === "Category info" ? "category" : "subcategory"} and will stay in sync between updates`}
        />

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
          >
            {errorMessage}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-form-border bg-muted px-5 py-4 sm:px-6">
        <button
          className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          type="submit"
          disabled={isLoading || !canSubmit}
        >
          {isLoading ? "Creating..." : "Create"}
        </button>
      </div>
    </form>
  );
}
