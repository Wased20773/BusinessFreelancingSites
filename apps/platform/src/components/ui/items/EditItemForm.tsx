"use client";

import Divider from "@/components/layout/Divider";
import type { ItemJson } from "@/types/types";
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

type EditItemFormParams = {
  canManage: boolean;
  itemData: ItemJson;
  imagePreview: string | null;
  cropImageSrc: string | null;
  crop: Point;
  zoom: number;
  croppedAreaPixels: Area | null;
  errorMessageImage: string | null;
  canSubmit: boolean;
  isProcessing: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  isSynced: boolean;
  hasSyncGroup: boolean;
  setIsSynced: Dispatch<SetStateAction<boolean>>;
  setCrop: Dispatch<SetStateAction<Point>>;
  setZoom: Dispatch<SetStateAction<number>>;
  handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void>;
  handleFormInput(event: InputEvent<HTMLFormElement>): void;
  handleImageChange(event: ChangeEvent<HTMLInputElement>): void;
  handleCropComplete(croppedArea: Area, croppedAreaPixels: Area): void;
  handleUseCrop(): Promise<void>;
  handleEditCrop(): void;
  handleDeleteImage(): Promise<void>;
  handleDelete(): Promise<void>;

  // Whether options set the price instead of the item.
  hasOptions: boolean;
  setHasOptions: Dispatch<SetStateAction<boolean>>;

  // The options editor (or read-only list), saved together with the item.
  options: ReactNode;
};

const inputClass =
  "mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50";

const labelClass = "font-medium";

export default function EditItemForm({
  canManage,
  handleSubmit,
  handleFormInput,
  isProcessing,
  itemData,
  imagePreview,
  cropImageSrc,
  crop,
  zoom,
  croppedAreaPixels,
  errorMessageImage,
  handleImageChange,
  setCrop,
  setZoom,
  handleCropComplete,
  handleUseCrop,
  handleEditCrop,
  handleDeleteImage,
  canSubmit,
  isSaving,
  isSynced,
  setIsSynced,
  hasSyncGroup,
  handleDelete,
  isDeleting,
  hasOptions,
  setHasOptions,
  options,
}: EditItemFormParams) {
  if (!canManage) {
    return (
      <section className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm">
        <div className="p-5 sm:p-6">
          <h2 className="text-base font-semibold">Item info</h2>

          <dl className="grid sm:grid-cols-2 mt-4 space-y-5 text-sm">
            <div>
              <dt className="font-medium text-muted-foreground">Name</dt>
              <dd className="mt-1">{itemData.name}</dd>
            </div>

            <div>
              <dt className="font-medium text-muted-foreground">Price</dt>
              <dd className="mt-1 font-medium">
                {hasOptions
                  ? "Uses Options"
                  : `$${Number(itemData.price).toFixed(2)}`}
              </dd>
            </div>

            <div className="sm:col-span-2">
              <dt className="font-medium text-muted-foreground">Description</dt>
              <dd className="mt-1 whitespace-pre-wrap">
                {itemData.description ?? "No description provided."}
              </dd>
            </div>

            <div>
              <dt className="font-medium text-muted-foreground">Contains</dt>
              <dd className="mt-1">
                {itemData.containsList.length > 0
                  ? itemData.containsList.join(", ")
                  : "No ingredients listed."}
              </dd>
            </div>

            <div>
              <dt className="font-medium text-muted-foreground">Calories (kcal)</dt>
              <dd className="mt-1">
                {itemData.calories !== null
                  ? `${itemData.calories} kcal`
                  : "Not provided"}
              </dd>
            </div>
          </dl>

          <Divider />

          <h3 className="text-sm font-medium">Image</h3>
          <div className="mt-3">
            {imagePreview ? (
              <Image
                src={imagePreview}
                alt={`${itemData.name} image`}
                width={300}
                height={300}
                className="max-h-[300px] w-auto rounded-md object-contain"
              />
            ) : (
              <p className="text-sm text-muted-foreground">No image provided.</p>
            )}
          </div>

          <Divider />

          <h3 className="text-sm font-medium">Availability</h3>
          <p className="mt-1 text-sm">
            {itemData.isAvailable ? "Available" : "Unavailable"}
            {!itemData.isVisible && ", hidden from your website"}
          </p>

          <p className="mt-4 inline-flex rounded-lg border border-panel-border bg-muted px-3 py-2 text-sm font-medium">
            Display Order: {itemData.order}
          </p>

          <Divider />

          {options}
        </div>
      </section>
    );
  }

  return (
    <form
      className="overflow-hidden rounded-2xl border border-form-border bg-form-background text-form-foreground shadow-sm"
      onSubmit={handleSubmit}
      onInput={handleFormInput}
    >
      <div className="p-5 sm:p-6">
        <fieldset disabled={isProcessing}>
          <legend className="text-base font-semibold">
            Item info
          </legend>

          <div className="mt-4 space-y-4">
            <ItemNamePriceFields
              name={itemData.name}
              price={Number(itemData.price)}
              hasOptions={hasOptions}
              setHasOptions={setHasOptions}
              savedOptions={itemData.options.length}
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
                defaultValue={itemData.description ?? ""}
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
                  defaultValue={itemData.containsList.join(", ")}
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
                  defaultValue={itemData.calories ?? ""}
                />
              </div>
            </div>
          </div>
        </fieldset>

        <Divider />

        <fieldset disabled={isProcessing}>
          <legend className="text-sm font-medium">Image</legend>

          <div className="mt-3">
            <label htmlFor="item-image" className={labelClass}>
              {itemData.imageKey ? "Replace image" : "Add image"}
            </label>
            <input
              className={inputClass}
              id="item-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />
          </div>

          {cropImageSrc && (
            <div className="mt-4">
              <p className="text-sm font-medium">Crop Image</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Move and zoom the image to select the area you want to use.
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
                className="block rounded-lg disabled:cursor-default"
                aria-label="Edit image crop"
              >
                <Image
                  src={imagePreview}
                  alt={`${itemData.name} image preview`}
                  width={300}
                  height={300}
                  className="max-h-[300px] w-auto rounded-md object-contain transition-opacity hover:opacity-80"
                />
              </button>

              <p className="mt-2 text-sm text-muted-foreground">
                Click the image to adjust the crop.
              </p>
            </div>
          )}

          {errorMessageImage && (
            <p role="alert" className="mt-3 text-sm text-danger-zone-title">
              {errorMessageImage}
            </p>
          )}

          {itemData.imageKey && (
            <button
              className="mt-4 rounded-lg border border-form-border px-3 py-2 text-sm font-medium opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
              disabled={isProcessing}
              onClick={handleDeleteImage}
            >
              Delete Image
            </button>
          )}
        </fieldset>

        <Divider />

        <fieldset disabled={isProcessing}>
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
              defaultChecked={itemData.isAvailable}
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
              defaultChecked={itemData.isVisible}
              className="size-4 accent-form-button"
            />
            Visible?
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Turn this off to hide it from your website without deleting it.
          </p>
        </fieldset>

        <p className="mt-4 inline-flex rounded-lg border border-form-border bg-muted px-3 py-2 text-sm font-medium">
          Display Order: {itemData.order}
        </p>

        <Divider />

        {options}

        {hasSyncGroup && (
          <>
            <Divider />
            <IsSyncedCheckbox
              hasSyncGroup={hasSyncGroup}
              htmlFor="sync-item"
              inputName="sync-item"
              isSynced={isSynced}
              setIsSynced={setIsSynced}
              isSaving={isSaving}
              description="Apply changes, including options, to synchronized copies across locations."
            />
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-form-border bg-muted px-5 py-4 sm:px-6">
        <button
          className="rounded-lg border border-danger-zone-border bg-danger-zone-button px-4 py-2 text-sm font-medium text-danger-zone-title opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
          type="button"
          disabled={isProcessing}
          onClick={handleDelete}
        >
          {isDeleting ? "Deleting..." : "Delete Item"}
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
