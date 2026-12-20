"use client";

import RequiredField from "@/components/ui/RequiredField";
import type { BusinessJson } from "@/types/types";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { SubmitEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import "../page.css";
import { ExternalLink, Pencil } from "lucide-react";
import PageState from "@/components/ui/PageState";
import DetailPageSkeleton from "@/components/ui/DetailPageSkeleton";
import { motion } from "motion/react";
import { fadeInMotion } from "@/components/motion/listMotion";
import Divider from "@/components/layout/Divider";
import Cropper, { type Area } from "react-easy-crop";
import DeleteBusinessSection from "@/components/ui/businesses/DeleteBusinessSection";
import LeaveBusinessSection from "@/components/ui/businesses/LeaveBusinessSection";

const DOMAIN_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/;

export default function SettingsPage() {
  const params = useParams<{
    businessId: string;
  }>();

  const businessId = params.businessId;

  const { data: session, status, update } = useSession();

  const [businessData, setBusinessData] = useState<BusinessJson | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isEditingImage, setIsEditingImage] = useState<boolean>(false);
  const [isSavingImage, setIsSavingImage] = useState<boolean>(false);
  const [errorMessageImage, setErrorMessageImage] = useState<string | null>(
    null,
  );

  // The business is loading (shows the page skeleton).
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // For Cropping
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [originalImageSrc, setOriginalImageSrc] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  // Business Name
  const [name, setName] = useState<string>("");
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [isSavingName, setIsSavingName] = useState<boolean>(false);
  const [errorMessageName, setErrorMessageName] = useState<string | null>(null);

  // Domain
  const [domain, setDomain] = useState<string>("");
  const [isEditingDomain, setIsEditingDomain] = useState<boolean>(false);
  const [isSavingDomain, setIsSavingDomain] = useState<boolean>(false);
  const [errorMessageDomain, setErrorMessageDomain] = useState<string | null>(
    null,
  );

  const currentAccessLevel = session?.user?.accessLevel;

  const canManageSettings =
    currentAccessLevel === "owner" || currentAccessLevel === "admin";
  const canViewSettings =
    canManageSettings ||
    currentAccessLevel === "staff" ||
    currentAccessLevel === "developer";

  useEffect(() => {
    async function getBusinessData() {
      setIsFetching(true);
      setErrorMessage(null);

      try {
        const businessToast = toast.promise<BusinessJson>(
          axios
            .get<BusinessJson>(`/api/businesses/${businessId}`)
            .then((response) => response.data),
          {
            loading: "Loading business settings...",
            success: "Business settings loaded.",
            error: (error) => {
              if (axios.isAxiosError<{ error?: string }>(error)) {
                return {
                  message: "Failed to load business settings.",
                  description:
                    error.response?.data?.error ??
                    `Status code: ${error.response?.status ?? "No response"}`,
                };
              }

              return {
                message: "Unexpected error.",
                description:
                  "Something went wrong while loading the business settings.",
              };
            },
          },
        );

        const data = await businessToast.unwrap();

        setBusinessData(data);
        setImagePreview(data.imageKey ?? null);
        setOriginalImageSrc(data.originalImageKey ?? data.imageKey ?? null);
        setName(data.name);
        setDomain(data.domain ?? "");
      } catch (error) {
        console.error("Error in Business Settings page:", error);

        if (axios.isAxiosError<{ error?: string }>(error)) {
          setErrorMessage(
            error.response?.data?.error ?? "Failed to load business settings.",
          );
        } else {
          setErrorMessage("Failed to load business settings.");
        }
      } finally {
        setIsFetching(false);
      }
    }

    if (status === "authenticated" && canViewSettings) {
      void getBusinessData();
    }
  }, [businessId, status, canViewSettings]);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (cropImageSrc?.startsWith("blob:")) {
      URL.revokeObjectURL(cropImageSrc);
    }

    if (
      originalImageSrc?.startsWith("blob:") &&
      originalImageSrc !== cropImageSrc
    ) {
      URL.revokeObjectURL(originalImageSrc);
    }

    const imageUrl = URL.createObjectURL(selectedFile);

    setSelectedImage(selectedFile);
    setOriginalImageSrc(imageUrl);
    setCropImageSrc(imageUrl);

    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);
    setCroppedAreaPixels(null);
    setErrorMessageImage(null);
  }

  function handleCropComplete(_croppedArea: Area, croppedAreaPixels: Area) {
    setCroppedAreaPixels(croppedAreaPixels);
  }

  async function createCroppedImage(
    imageSrc: string,
    cropArea: Area,
    originalFile: File | null,
  ): Promise<File> {
    const sourceImage = document.createElement("img");

    sourceImage.crossOrigin = "anonymous";
    sourceImage.src = imageSrc;

    await new Promise<void>((resolve, reject) => {
      sourceImage.onload = () => resolve();
      sourceImage.onerror = () => reject(new Error("Failed to load image."));
    });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not create image canvas.");
    }

    /*
     * We use the crop's actual pixel dimensions.
     *
     * This means we're NOT forcing everything into something
     * like 200x200 or 500x500.
     */
    canvas.width = cropArea.width;
    canvas.height = cropArea.height;

    context.drawImage(
      sourceImage,

      cropArea.x,
      cropArea.y,
      cropArea.width,
      cropArea.height,

      0,
      0,
      cropArea.width,
      cropArea.height,
    );

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Failed to crop image."));
          }
        },

        originalFile?.type ?? "image/webp",

        0.95,
      );
    });

    const imageType = originalFile?.type ?? "image/webp";

    return new File([blob], originalFile?.name ?? "business-image.webp", {
      type: imageType,
    });
  }

  async function handleUseCrop() {
    if (!cropImageSrc || !croppedAreaPixels) {
      return;
    }

    try {
      const croppedImage = await createCroppedImage(
        cropImageSrc,
        croppedAreaPixels,
        selectedImage,
      );

      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }

      setImage(croppedImage);
      setImagePreview(URL.createObjectURL(croppedImage));

      setCropImageSrc(null);
    } catch (error) {
      console.error("Error cropping business image:", error);

      setErrorMessageImage(
        "Something went wrong while cropping the business image.",
      );
    }
  }

  function handleEditCrop() {
    if (!originalImageSrc) {
      return;
    }

    setCropImageSrc(originalImageSrc);
  }

  async function handleImageSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!businessData || !canManageSettings || !image) {
      return;
    }

    setIsSavingImage(true);
    setErrorMessageImage(null);

    const formData = new FormData();
    formData.append("image", image);

    if (selectedImage) {
      formData.append("originalImage", selectedImage);
    }

    try {
      const imageRequest = businessData.imageKey
        ? axios.patch(`/api/businesses/${businessId}/image`, formData)
        : axios.post(`/api/businesses/${businessId}/image`, formData);

      const imageToast = toast.promise(imageRequest, {
        loading: businessData.imageKey
          ? "Replacing business image..."
          : "Uploading business image...",

        success: businessData.imageKey
          ? "Business image replaced."
          : "Business image uploaded.",

        error: (error) => {
          if (axios.isAxiosError<{ error?: string }>(error)) {
            return {
              message: businessData.imageKey
                ? "Failed to replace business image."
                : "Failed to upload business image.",

              description:
                error.response?.data?.error ??
                `Status code: ${error.response?.status ?? "No response"}`,
            };
          }

          return {
            message: "Unexpected error.",
            description:
              "Something went wrong while updating the business image.",
          };
        },
      });

      await imageToast.unwrap();

      /*
       * Refresh the selected-business JWT context.
       *
       * This generates a new presigned image URL and updates
       * the sidebar/navbar immediately.
       */
      const updatedSession = await update({
        businessId,
      });

      const updatedImageKey = updatedSession?.user?.businessImageKey ?? null;

      setBusinessData((current) =>
        current
          ? {
              ...current,
              imageKey: updatedImageKey,
              originalImageKey: originalImageSrc,
            }
          : current,
      );

      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }

      setImage(null);
      setSelectedImage(null);
      setCropImageSrc(null);
      setImagePreview(updatedImageKey);
      setIsEditingImage(false);
    } catch (error) {
      console.error("Error updating business image:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessageImage(
          error.response?.data?.error ?? "Failed to update the business image.",
        );
      } else {
        setErrorMessageImage("Failed to update the business image.");
      }
    } finally {
      setIsSavingImage(false);
    }
  }

  async function handleDeleteImage() {
    if (!businessData?.imageKey || !canManageSettings) {
      return;
    }

    setIsSavingImage(true);
    setErrorMessageImage(null);

    try {
      const imageToast = toast.promise(
        axios.delete(`/api/businesses/${businessId}/image`),
        {
          loading: "Deleting business image...",
          success: "Business image deleted.",

          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to delete business image.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description:
                "Something went wrong while deleting the business image.",
            };
          },
        },
      );

      await imageToast.unwrap();

      /*
       * Refresh the JWT so the sidebar/navbar also removes
       * the deleted business image.
       */
      await update({
        businessId,
      });

      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }

      setBusinessData((current) =>
        current
          ? {
              ...current,
              imageKey: null,
              originalImageKey: null,
            }
          : current,
      );

      if (originalImageSrc?.startsWith("blob:")) {
        URL.revokeObjectURL(originalImageSrc);
      }

      setImage(null);
      setSelectedImage(null);
      setCropImageSrc(null);
      setOriginalImageSrc(null);
      setImagePreview(null);
      setIsEditingImage(false);
    } catch (error) {
      console.error("Error deleting business image:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessageImage(
          error.response?.data?.error ?? "Failed to delete the business image.",
        );
      } else {
        setErrorMessageImage("Failed to delete the business image.");
      }
    } finally {
      setIsSavingImage(false);
    }
  }

  function cancelImageEdit() {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    if (cropImageSrc?.startsWith("blob:")) {
      URL.revokeObjectURL(cropImageSrc);
    }

    if (
      originalImageSrc?.startsWith("blob:") &&
      originalImageSrc !== cropImageSrc
    ) {
      URL.revokeObjectURL(originalImageSrc);
    }

    setImage(null);
    setSelectedImage(null);
    setCropImageSrc(null);

    setOriginalImageSrc(
      businessData?.originalImageKey ?? businessData?.imageKey ?? null,
    );
    setImagePreview(businessData?.imageKey ?? null);

    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);
    setCroppedAreaPixels(null);

    setErrorMessageImage(null);
    setIsEditingImage(false);
  }

  async function handleNameSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!businessData || !canManageSettings) {
      return;
    }

    const businessName = name.trim();

    if (!businessName) {
      setErrorMessageName("A business name must be entered.");
      return;
    }

    if (businessName === businessData.name) {
      setIsEditingName(false);
      return;
    }

    setIsSavingName(true);
    setErrorMessageName(null);

    try {
      const updateToast = toast.promise<BusinessJson>(
        axios
          .patch<BusinessJson>(`/api/businesses/${businessId}`, {
            name: businessName,
          })
          .then((response) => response.data),
        {
          loading: "Updating business name...",
          success: "Business name updated.",
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to update business name.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description:
                "Something went wrong while updating the business name.",
            };
          },
        },
      );

      const updatedBusiness = await updateToast.unwrap();

      setBusinessData((current) =>
        current
          ? {
              ...current,
              ...updatedBusiness,
            }
          : updatedBusiness,
      );

      setName(updatedBusiness.name);

      /*
       * Refresh the JWT's selected-business context.
       * This updates businessName in the sidebar/nav.
       */
      await update({
        businessId,
      });

      setIsEditingName(false);
    } catch (error) {
      console.error("Error updating business name:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessageName(
          error.response?.data?.error ?? "Failed to update the business name.",
        );
      } else {
        setErrorMessageName("Failed to update the business name.");
      }
    } finally {
      setIsSavingName(false);
    }
  }

  async function handleDomainSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!businessData || !canManageSettings) {
      return;
    }

    const businessDomain = domain.trim();

    if (!businessDomain) {
      setErrorMessageDomain("A business domain must be entered.");
      return;
    }

    if (!DOMAIN_REGEX.test(businessDomain)) {
      setErrorMessageDomain(
        "The domain must end with a valid TLD, such as .com, .net, or .org.",
      );
      return;
    }

    if (businessDomain === (businessData.domain ?? "")) {
      setIsEditingDomain(false);
      return;
    }

    setIsSavingDomain(true);
    setErrorMessageDomain(null);

    try {
      const updateToast = toast.promise<BusinessJson>(
        axios
          .patch<BusinessJson>(`/api/businesses/${businessId}`, {
            domain: businessDomain,
          })
          .then((response) => response.data),
        {
          loading: "Updating business domain...",
          success: "Business domain updated.",
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to update business domain.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description:
                "Something went wrong while updating the business domain.",
            };
          },
        },
      );

      const updatedBusiness = await updateToast.unwrap();

      setBusinessData((current) =>
        current
          ? {
              ...current,
              ...updatedBusiness,
            }
          : updatedBusiness,
      );

      setDomain(updatedBusiness.domain ?? "");

      setIsEditingDomain(false);
    } catch (error) {
      console.error("Error updating business domain:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessageDomain(
          error.response?.data?.error ??
            "Failed to update the business domain.",
        );
      } else {
        setErrorMessageDomain("Failed to update the business domain.");
      }
    } finally {
      setIsSavingDomain(false);
    }
  }

  function handleDomainChange(value: string) {
    const formattedDomain = value
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/[^a-z0-9.-]/g, "");

    setDomain(formattedDomain);
  }

  function cancelNameEdit() {
    if (!businessData) return;

    setName(businessData.name);
    setErrorMessageName(null);
    setIsEditingName(false);
  }

  function cancelDomainEdit() {
    if (!businessData) return;

    setDomain(businessData.domain ?? "");

    setErrorMessageDomain(null);
    setIsEditingDomain(false);
  }

  const pageState = PageState({
    status,
    canView: canViewSettings,
    pageTitle: "Business Settings",
    reason: "Your current access level does not include business settings.",
  });

  if (pageState) {
    return pageState;
  }

  if (isFetching) {
    return (
      <DetailPageSkeleton
        label="Loading settings"
        sections={[1, 1, 1]}
        hasBackLink={false}
        showDanger
      />
    );
  }

  if (errorMessage) {
    return <p className="p-5">{errorMessage}</p>;
  }

  if (!businessData) {
    return <p className="p-5">No business data was found.</p>;
  }

  return (
    <motion.section
      {...fadeInMotion}
      className="mx-auto max-w-[1000px] p-5"
      aria-labelledby="settings-heading"
    >
      <div>
        <h1 id="settings-heading" className="text-3xl font-semibold">
          Settings
        </h1>
        <p className="mt-1 text-muted-foreground">
          {canManageSettings
            ? "Manage your business identity and website information."
            : "View your business identity and website information."}
        </p>
      </div>

      <section className="mt-5 rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6">
        {/* Business Image */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">
                Business Image
              </h2>
              <p className="mt-1 max-w-[700px] text-sm text-muted-foreground">
                {canManageSettings
                  ? "Your business image is used throughout the platform and may be displayed on your business website."
                  : "A business image is used throughout the platform and may be displayed on your business website"}
              </p>
            </div>

            {canManageSettings && !isEditingImage && (
              <button
                type="button"
                aria-label="Edit business image"
                className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
                onClick={() => setIsEditingImage(true)}
              >
                <Pencil size={20} aria-hidden="true" />
              </button>
            )}
          </div>

          {isEditingImage ? (
            <form className="mt-4" onSubmit={handleImageSubmit}>
              <label
                className="font-medium"
                htmlFor="business-image"
              >
                Business Image
              </label>
              <input
                id="business-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={isSavingImage}
                className="mt-1 block w-full rounded-lg border-[0.1rem] border-b-[0.2rem] border-settings-input-border bg-settings-input px-3 py-2 disabled:opacity-50"
              />

              {cropImageSrc && (
                <div className="mt-4">
                  <p className="text-sm font-medium">
                    Crop Image
                  </p>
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
                <>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleEditCrop}
                      className="block rounded-lg disabled:cursor-default"
                      aria-label="Edit image crop"
                    >
                      <Image
                        src={imagePreview}
                        alt="Business image preview"
                        width={120}
                        height={120}
                        className="rounded-lg object-contain transition-opacity hover:opacity-80"
                      />
                    </button>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Click the image to adjust the crop.
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-between gap-2">
                    <div>
                      {businessData.imageKey && (
                        <button
                          type="button"
                          disabled={isSavingImage}
                          onClick={() => void handleDeleteImage()}
                          className="rounded-lg border border-delete-image-border bg-panel px-4 py-2 text-sm font-medium text-delete-image-foreground opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50"
                        >
                          Delete Image
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isSavingImage}
                        onClick={cancelImageEdit}
                        className="rounded-lg border border-panel-divider bg-panel px-4 py-2 text-sm font-medium opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingImage || !image}
                        className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSavingImage
                          ? "Saving..."
                          : businessData.imageKey
                            ? "Save"
                            : "Upload Image"}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {errorMessageImage && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
                >
                  {errorMessageImage}
                </p>
              )}
            </form>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Current Image</p>
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  alt={`${businessData.name} image`}
                  width={120}
                  height={120}
                  className="mt-2 rounded-lg object-contain"
                />
              ) : (
                <p className="mt-1 text-sm font-medium">
                  No business image configured
                </p>
              )}
            </div>
          )}
        </div>

        <Divider />

        {/* Business Name */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">
                Business Name
              </h2>
              <p className="mt-1 max-w-[700px] text-sm text-muted-foreground">
                Your business name is used throughout the platform and may be
                displayed on your business website.
              </p>
            </div>

            {canManageSettings && !isEditingName && (
              <button
                type="button"
                aria-label="Edit business name"
                className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
                onClick={() => setIsEditingName(true)}
              >
                <Pencil size={20} aria-hidden="true" />
              </button>
            )}
          </div>

          {isEditingName ? (
            <form className="mt-4" onSubmit={handleNameSubmit}>
              <label
                className="font-medium"
                htmlFor="business-name"
              >
                Business Name <RequiredField />
              </label>
              <input
                id="business-name"
                name="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isSavingName}
                required
                className="mt-1 block w-full rounded-lg border-[0.1rem] border-b-[0.2rem] border-settings-input-border bg-settings-input px-3 py-2 disabled:opacity-50"
              />

              {errorMessageName && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
                >
                  {errorMessageName}
                </p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isSavingName}
                  onClick={cancelNameEdit}
                  className="rounded-lg border border-panel-divider bg-panel px-4 py-2 text-sm font-medium opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingName ||
                    !name.trim() ||
                    name.trim() === businessData.name
                  }
                  className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingName ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Current Name</p>
              <p className="mt-1 font-medium">
                {businessData.name}
              </p>
            </div>
          )}
        </div>

        <Divider />

        {/* Domain */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">Domain</h2>
              <p className="mt-1 max-w-[700px] text-sm text-muted-foreground">
                The domain identifies the website associated with this business.
                Only change it when the website&apos;s domain changes or the
                current value is incorrect.
              </p>
            </div>

            {canManageSettings && !isEditingDomain && (
              <button
                type="button"
                aria-label="Edit business domain"
                className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
                onClick={() => setIsEditingDomain(true)}
              >
                <Pencil size={20} aria-hidden="true" />
              </button>
            )}
          </div>

          {isEditingDomain ? (
            <form className="mt-4" onSubmit={handleDomainSubmit}>
              <label
                className="font-medium"
                htmlFor="business-domain"
              >
                Domain <RequiredField />
              </label>

              <div className="mt-1 flex items-center">
                <span className="shrink-0 rounded-l-lg border-[0.1rem] border-r-0 border-b-[0.2rem] border-settings-input-border bg-settings-input-prefix px-3 py-2 text-muted-foreground">
                  https://
                </span>
                <input
                  id="business-domain"
                  name="domain"
                  type="text"
                  value={domain}
                  onChange={(event) => handleDomainChange(event.target.value)}
                  disabled={isSavingDomain}
                  required
                  className="min-w-0 flex-1 rounded-r-lg border-[0.1rem] border-b-[0.2rem] border-settings-input-border bg-settings-input px-3 py-2 disabled:opacity-50"
                />
              </div>

              {errorMessageDomain && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
                >
                  {errorMessageDomain}
                </p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isSavingDomain}
                  onClick={cancelDomainEdit}
                  className="rounded-lg border border-panel-divider bg-panel px-4 py-2 text-sm font-medium opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingDomain ||
                    !domain.trim() ||
                    domain === (businessData.domain ?? "")
                  }
                  className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingDomain ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Current Domain</p>

              {businessData.domain ? (
                <Link
                  href={`https://${businessData.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 break-all text-business-link hover:underline"
                >
                  <ExternalLink size={15} />
                  <span>https://{businessData.domain}</span>
                </Link>
              ) : (
                <p className="mt-1 text-sm font-medium">
                  No domain configured
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* The owner deletes the business; everyone else can leave it. */}
      {currentAccessLevel === "owner" ? (
        <DeleteBusinessSection
          businessId={businessId}
          businessName={businessData.name}
        />
      ) : (
        <LeaveBusinessSection
          businessId={businessId}
          businessName={businessData.name}
        />
      )}
    </motion.section>
  );
}
