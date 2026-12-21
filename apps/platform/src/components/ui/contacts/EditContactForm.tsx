import type { ContactJson } from "@/types/types";
import type {
  ChangeEvent,
  Dispatch,
  InputEvent,
  SetStateAction,
  SubmitEvent,
} from "react";
import IsSyncedCheckbox from "../IsSyncedCheckbox";

type FormChangeEvent =
  | InputEvent<HTMLFormElement>
  | ChangeEvent<HTMLFormElement>;

type EditContactFormParams = {
  contactData: ContactJson;
  isProcessing: boolean;
  errorMessage: string | null;
  canSubmit: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  isSynced: boolean;
  setIsSynced: Dispatch<SetStateAction<boolean>>;
  handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void>;
  handleFormInput(event: FormChangeEvent): void;
  handleDelete(): Promise<void>;
};

const inputClass =
  "mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50";

export default function EditContactForm({
  contactData,
  isProcessing,
  errorMessage,
  canSubmit,
  isSaving,
  isDeleting,
  isSynced,
  setIsSynced,
  handleSubmit,
  handleFormInput,
  handleDelete,
}: EditContactFormParams) {
  return (
    <form
      className="overflow-hidden rounded-2xl border border-form-border bg-form-background text-form-foreground shadow-sm"
      onSubmit={handleSubmit}
      onInput={handleFormInput}
      onChange={handleFormInput}
    >
      <div className="space-y-6 p-5 sm:p-6">
        <fieldset disabled={isProcessing} className="space-y-4">
          <legend className="mb-3 text-lg font-semibold">
            Contact info
          </legend>

          <div>
            <label
              htmlFor="contact-phone-number"
              className="font-medium"
            >
              Phone number
            </label>
            <input
              className={inputClass}
              id="contact-phone-number"
              name="phoneNumber"
              type="tel"
              autoComplete="tel"
              pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}"
              placeholder="000-000-0000"
              defaultValue={contactData.phoneNumber ?? ""}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="font-medium"
            >
              Email
            </label>
            <input
              className={inputClass}
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={contactData.email ?? ""}
            />
          </div>
        </fieldset>

        <fieldset disabled={isProcessing}>
          <legend className="text-lg font-semibold">
            Contact type
          </legend>

          <p className="mb-4 text-sm leading-6 text-muted-foreground">
            Personal contacts belong to an individual while a business contact
            belongs to the business itself. This helps developers display either
            type, both, or neither on your website.
          </p>

          <label
            htmlFor="contact-personal"
            className="flex cursor-pointer items-center gap-2 text-sm font-medium"
          >
            <input
              id="contact-personal"
              name="contactType"
              type="checkbox"
              defaultChecked={contactData.isPersonal}
              className="size-4 accent-form-button"
            />
            Is this a personal contact?
          </label>
        </fieldset>

        {contactData.syncGroupId && (
          <div className="border-t border-form-border pt-5">
            <IsSyncedCheckbox
              hasSyncGroup={Boolean(contactData.syncGroupId)}
              htmlFor="sync-contact"
              inputName="sync-contact"
              isSynced={isSynced}
              setIsSynced={setIsSynced}
              isSaving={isProcessing}
              description="Synchronize this contact across locations"
            />
          </div>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
          >
            {errorMessage}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-form-border bg-muted px-5 py-4 sm:px-6">
        <button
          className="rounded-lg border border-danger-zone-border bg-danger-zone-button px-4 py-2 text-sm font-medium text-danger-zone-title opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          type="button"
          disabled={isProcessing}
          onClick={handleDelete}
        >
          {isDeleting ? "Deleting..." : "Delete Contact"}
        </button>

        <button
          className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          type="submit"
          disabled={isProcessing || !canSubmit}
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
