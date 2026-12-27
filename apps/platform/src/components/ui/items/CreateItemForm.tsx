"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import Divider from "@/components/layout/Divider";
import Image from "next/image";
import type {
  ChangeEvent,
  Dispatch,
  InputEvent,
  ReactNode,
  SetStateAction,
  SubmitEvent,
} from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import IsSyncedCheckbox from "../IsSyncedCheckbox";
import ItemNamePriceFields from "./ItemNamePriceFields";

type CreateItemFormProps = {
  handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void>;
  handleFormInput(event: InputEvent<HTMLFormElement>): void;

  isLoading: boolean;
  isCreating: boolean;

  errorMessage: string | null;
  errorMessageImage: string | null;

  canSubmit: boolean;
  latestOrder: number;

  hasSyncGroup: boolean;
  isSynced: boolean;
  setIsSynced: Dispatch<SetStateAction<boolean>>;

  imagePreview: string | null;

  cropImageSrc: string | null;
  crop: Point;
  zoom: number;
  croppedAreaPixels: Area | null;

  handleImageChange(event: ChangeEvent<HTMLInputElement>): void;

  setCrop: Dispatch<SetStateAction<Point>>;
  setZoom: Dispatch<SetStateAction<number>>;

  handleCropComplete(croppedArea: Area, croppedAreaPixels: Area): void;
  handleUseCrop(): Promise<void>;
  handleEditCrop(): void;

  // Whether options set the price instead of the item.
  hasOptions: boolean;
  setHasOptions: Dispatch<SetStateAction<boolean>>;

  // The options editor, saved together with the item.
  options: ReactNode;
};

const inputClass =
  "mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50";

const labelClass = "font-medium";

export default function CreateItemForm({
  handleSubmit,
  handleFormInput,
  isLoading,
  isCreating,
  errorMessage,
  errorMessageImage,
  canSubmit,
  latestOrder,
  hasSyncGroup,
  isSynced,
  setIsSynced,
  imagePreview,
  cropImageSrc,
  crop,
  zoom,
  croppedAreaPixels,
  handleImageChange,
  setCrop,
  setZoom,
  handleCropComplete,
  handleUseCrop,
  handleEditCrop,
  hasOptions,
  setHasOptions,
  options,
}: CreateItemFormProps) {
  return (
    <form
      className="overflow-hidden rounded-2xl border border-form-border bg-form-background text-form-foreground shadow-sm"
      onSubmit={handleSubmit}
      onInput={handleFormInput}
    >
      <div className="p-5 sm:p-6">
        <fieldset disabled={isLoading || isCreating}>
          <legend className="text-base font-semibold">
            Item info
          </legend>

          <div className="mt-4 space-y-4">
            <ItemNamePriceFields
              hasOptions={hasOptions}
              setHasOptions={setHasOptions}
            />

            <div>
              <label htmlFor="item-description" className={labelClass}>
                Description
              </label>
              <textarea
                className={inputClass}
                id="item-description"
                name="description"
                rows={4}
              />
            </div>

            <div className="grid sm:grid-cols-[1fr_100px] gap-5">
              <div className="flex flex-col justify-end">
                <label htmlFor="item-contains" className={labelClass}>
                  What does the item contain? Please separate with a comma.
                </label>
                <input
                  className={inputClass}
                  id="item-contains"
                  name="containsList"
                  type="text"
                  placeholder="pepper, salt, onions ..."
                />
              </div>

              <div className="flex flex-col justify-end">
                <label htmlFor="item-calories" className={labelClass}>
                  Calories (kcal)
                </label>
                <input
                  className={inputClass}
                  id="item-calories"
                  name="calories"
                  type="number"
                  min="0"
                  step="5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="item-image" className={labelClass}>
                Image
              </label>
              <input
                className={inputClass}
                id="item-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              {cropImageSrc && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground">
                    Adjust the image crop below.
                  </p>

                  <div className="relative mt-3 h-[400px] w-full overflow-hidden rounded-lg bg-black">
                    <Cropper
                      image={cropImageSrc}
                      // Load the image with CORS, the same way the crop step does.
                      // A saved image comes from S3 (another domain); without this
                      // the browser may reuse a non-CORS copy and the crop fails.
                      mediaProps={{ crossOrigin: "anonymous" }}
                      crop={crop}
                      zoom={zoom}
                      aspect={1}
                      onCropChange={setCrop}
                      onZoomChange={setZoom}
                      onCropComplete={handleCropComplete}
                    />
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => void handleUseCrop()}
                      disabled={!croppedAreaPixels}
                      className="rounded-lg border border-crop-button-border bg-crop-button px-4 py-2 text-sm font-medium text-crop-button-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}

              {!cropImageSrc && imagePreview && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleEditCrop}
                    className="block"
                    aria-label="Adjust item image crop"
                  >
                    <Image
                      src={imagePreview}
                      alt="Item image preview"
                      width={300}
                      height={300}
                      className="max-h-[300px] w-auto rounded-md object-contain"
                    />
                  </button>

                  <p className="mt-2 text-sm text-muted-foreground">
                    Select the image to adjust the crop.
                  </p>
                </div>
              )}

              {errorMessageImage && (
                <p role="alert" className="mt-2 text-sm text-danger-zone-title">
                  {errorMessageImage}
                </p>
              )}
            </div>

            <fieldset disabled={isLoading || isCreating}>
              <legend className="text-sm font-medium">
                Availability
              </legend>

              <label
                htmlFor="item-available"
                className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-medium"
              >
                <input
                  id="item-available"
                  name="isAvailable"
                  type="checkbox"
                  defaultChecked
                  className="size-4 accent-form-button"
                />
                Available?
              </label>
              <p className="mt-1 text-xs text-muted-foreground">
                Turn this off when it&apos;s sold out. Your website can still show
                it.
              </p>

              <label
                htmlFor="item-visible"
                className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-medium"
              >
                <input
                  id="item-visible"
                  name="isVisible"
                  type="checkbox"
                  defaultChecked
                  className="size-4 accent-form-button"
                />
                Visible?
              </label>
              <p className="mt-1 text-xs text-muted-foreground">
                Turn this off to hide it from your website without deleting it.
              </p>
            </fieldset>
          </div>
        </fieldset>

        <Divider />

        {options}

        <Divider />

        <div>
          <p className="text-sm font-medium">Display Order</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            A lower order appears first on your website. You can reorder items
            in the items list using the{" "}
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

        {hasSyncGroup && (
          <>
            <Divider />
            <IsSyncedCheckbox
              hasSyncGroup={hasSyncGroup}
              htmlFor="sync-items"
              inputName="sync-items"
              isSynced={isSynced}
              setIsSynced={setIsSynced}
              isSaving={isLoading || isCreating}
              description="Creates this item and its options for all locations in the same synced category."
            />
          </>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
          >
            {errorMessage}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-form-border bg-muted px-5 py-4 sm:px-6">
        <button
          className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          type="submit"
          disabled={isCreating || isLoading || !canSubmit}
        >
          {isCreating ? "Creating..." : "Create"}
        </button>
      </div>
    </form>
  );
}
