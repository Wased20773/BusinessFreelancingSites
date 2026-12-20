"use client";

import { Pencil, X } from "lucide-react";
import RequiredField from "@/components/ui/RequiredField";
import { formatDateTime } from "@/lib/time/formatDateTime";
import {
  deleteBusinessApiKey,
  getApiKeys,
  updateBusinessApiKey,
} from "@/lib/api/apiKeys";
import { ACCESS_LEVEL, type BusinessApiKeyJson } from "@/types/types";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { SubmitEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { planLimitAction } from "@/lib/api/planLimitAction";
import { useSession } from "next-auth/react";
import PageState from "@/components/ui/PageState";
import DetailPageSkeleton from "@/components/ui/DetailPageSkeleton";
import { motion } from "motion/react";
import { fadeInMotion } from "@/components/motion/listMotion";
import PageHeading from "@/components/ui/PageHeader";

export default function ApiKeyDetailsPage() {
  const params = useParams<{
    businessId: string;
    apiKeyId: string;
  }>();

  const businessId = params.businessId;
  const apiKeyId = params.apiKeyId;

  const router = useRouter();

  const [apiKeyData, setApiKeyData] = useState<BusinessApiKeyJson | null>(null);

  // isFetching: the API key is loading (shows the page skeleton).
  // isLoading: a link was clicked and the next page is opening.
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [selectedName, setSelectedName] = useState<string>("");
  const [selectedIsActive, setSelectedIsActive] = useState<boolean>(true);
  // One origin per line
  const [selectedOrigins, setSelectedOrigins] = useState<string>("");

  // Delete
  const [clickedDelete, setClickedDelete] = useState<boolean>(false);
  const [loadingDelete, setLoadingDelete] = useState<boolean>(false);
  const [deleteVerification, setDeleteVerification] = useState<string>("");

  const { data: session, status } = useSession();
  const currentAccessLevel = session?.user?.accessLevel;
  const canManageApiKeys = currentAccessLevel === ACCESS_LEVEL.developer;

  useEffect(() => {
    async function getApiKeyData() {
      setIsFetching(true);
      setErrorMessage(null);

      try {
        const apiKeyToast = toast.promise<BusinessApiKeyJson[]>(
          getApiKeys(businessId),
          {
            loading: "Loading API key...",
            success: "API key loaded.",
            error: (error) => {
              if (axios.isAxiosError<{ error?: string }>(error)) {
                return {
                  message: "Failed to load API key.",
                  description:
                    error.response?.data?.error ??
                    `Status code: ${error.response?.status ?? "No response"}`,
                };
              }

              return {
                message: "Unexpected error.",
                description: "Something went wrong while loading the API key.",
              };
            },
          },
        );

        const data = await apiKeyToast.unwrap();

        const selectedApiKey = data.find((apiKey) => apiKey.id === apiKeyId);

        if (!selectedApiKey) {
          setApiKeyData(null);
          setErrorMessage("API key could not be found.");
          return;
        }

        setApiKeyData(selectedApiKey);
        setSelectedName(selectedApiKey.name);
        setSelectedIsActive(selectedApiKey.isActive);
        setSelectedOrigins(selectedApiKey.allowedOrigins.join("\n"));
      } catch (error) {
        console.error("Error in API Key page:", error);

        if (axios.isAxiosError<{ error?: string }>(error)) {
          setErrorMessage(
            error.response?.data?.error ?? "Failed to load API key.",
          );
        } else {
          setErrorMessage("Failed to load API key.");
        }
      } finally {
        setIsFetching(false);
      }
    }

    if (status === "authenticated" && canManageApiKeys) {
      void getApiKeyData();
    }
  }, [businessId, apiKeyId, status, canManageApiKeys]);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!apiKeyData) return;

    const name = selectedName.trim();

    if (!name) {
      setErrorMessage("API key name is required.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const updateToast = toast.promise(
        updateBusinessApiKey(businessId, apiKeyData.id, {
          name,
          isActive: selectedIsActive,
          allowedOrigins: selectedOrigins
            .split(/[\s,]+/)
            .map((origin) => origin.trim())
            .filter(Boolean),
        }),
        {
          loading: "Updating API key...",
          success: (data) => ({
            message: "API key updated.",
            description: `${data.name} was updated successfully.`,
          }),
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to update API key.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
                ...planLimitAction(error, businessId),
              };
            }

            return {
              message: "Unexpected error.",
              description: "Something went wrong while updating the API key.",
            };
          },
        },
      );

      const updatedApiKey = await updateToast.unwrap();

      /*
       * PATCH only returns the fields it selects,
       * so preserve the fields from the original record.
       */
      setApiKeyData((current) =>
        current
          ? {
              ...current,
              ...updatedApiKey,
            }
          : current,
      );

      setSelectedName(updatedApiKey.name);
      setSelectedIsActive(updatedApiKey.isActive);
      setSelectedOrigins(updatedApiKey.allowedOrigins.join("\n"));

      setIsEdit(false);
    } catch (error) {
      console.error("Failed to update API key:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.error ?? "Failed to update API key.",
        );
      } else {
        setErrorMessage("Failed to update API key.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function cancelEdit() {
    if (!apiKeyData) return;

    setSelectedName(apiKeyData.name);
    setSelectedIsActive(apiKeyData.isActive);
    setSelectedOrigins(apiKeyData.allowedOrigins.join("\n"));
    setErrorMessage(null);
    setIsEdit(false);
  }

  async function handleDelete(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!apiKeyData) return;

    if (deleteVerification !== apiKeyData.name) {
      return;
    }

    setLoadingDelete(true);
    setErrorMessage(null);

    try {
      const deleteToast = toast.promise(
        deleteBusinessApiKey(businessId, apiKeyData.id),
        {
          loading: "Deleting API key...",
          success: (data) => ({
            message: "API key deleted.",
            description: data.message,
          }),
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to delete API key.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description: "Something went wrong while deleting the API key.",
            };
          },
        },
      );

      await deleteToast.unwrap();

      router.push(`/businesses/${businessId}/api-keys`);
    } catch (error) {
      console.error("Failed to delete API key:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.error ?? "Failed to delete API key.",
        );
      } else {
        setErrorMessage("Failed to delete API key.");
      }
    } finally {
      setLoadingDelete(false);
    }
  }

  const pageState = PageState({
    status,
    isLoading,
    canView: canManageApiKeys,
    pageTitle: "Api Key Management",
    reason: "Your current access level does not include api key management.",
  });

  if (pageState) {
    return pageState;
  }

  if (isFetching) {
    return (
      <DetailPageSkeleton
        label="Loading API key"
        sections={[4, 3, 2]}
        showDanger
      />
    );
  }

  if (!apiKeyData) {
    return <p className="p-5">{errorMessage}</p>;
  }

  return (
    <motion.section
      {...fadeInMotion}
      className="relative max-w-[1000px] mx-auto"
      aria-labelledby="api-key-heading"
    >
      {/* Heading */}
      <PageHeading
        path={`/businesses/${businessId}/api-keys`}
        ariaLabel="Return to API keys"
        setIsLoading={setIsLoading}
        headingId="api-key-heading"
        heading="Go Back"
      />

      <div className="p-5 pt-0">
        <p className="text-muted-foreground mt-2">
          View and manage this Business Platform API key.
        </p>

        {/* Main Information */}
        <section className="border border-panel-border rounded-xl shadow-sm mt-6 p-5 bg-panel">
          {/* Key Information */}
          <div>
            <h2 className="text-xl font-semibold">API Key Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mt-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium mt-1">{apiKeyData.name}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Status</p>

                <span
                  className={`
                    inline-flex mt-1
                    rounded-md
                    px-2 py-1
                    text-sm font-medium
                    ${
                      apiKeyData.isActive
                        ? "bg-api-key-active text-api-key-active-foreground"
                        : "bg-api-key-inactive text-api-key-inactive-foreground"
                    }
                  `}
                >
                  {apiKeyData.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Key Identifier</p>
                <p className="font-mono text-sm mt-1 break-all">
                  {apiKeyData.keyPrefix}••••••••
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-panel-border my-6" />

          {/* Settings */}
          <div>
            <div className="flex justify-between items-start gap-4">
              <div>
                <h2 className="text-xl font-semibold">Settings</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Change the name, availability, or allowed origins of this API
                  key.
                </p>
              </div>

              {!isEdit && (
                <button
                  type="button"
                  aria-label="Edit API key"
                  className="shrink-0 rounded-lg p-2 hover:bg-muted transition-colors"
                  onClick={() => setIsEdit(true)}
                >
                  <Pencil size={22} aria-hidden="true" />
                </button>
              )}
            </div>

            {isEdit ? (
              <form className="mt-5" onSubmit={handleSubmit}>
                {/* Name */}
                <div>
                  <label className="font-semibold" htmlFor="api-key-name">
                    Key Name <RequiredField />
                  </label>

                  <input
                    id="api-key-name"
                    name="name"
                    type="text"
                    value={selectedName}
                    onChange={(event) => setSelectedName(event.target.value)}
                    disabled={isSaving}
                    required
                    className="
                      block w-full mt-1
                      rounded-lg
                      border-[0.1rem] border-b-[0.2rem]
                      border-settings-input-border
                      bg-settings-input
                      px-3 py-2
                      disabled:opacity-50
                    "
                  />
                </div>

                {/* Active */}
                <div className="flex items-start justify-between gap-5 mt-5">
                  <div>
                    <label className="font-semibold" htmlFor="api-key-active">
                      API Key Active
                    </label>

                    <p className="text-sm text-muted-foreground mt-1">
                      An inactive key can no longer be used to access this
                      business through the API.
                    </p>
                  </div>

                  <input
                    id="api-key-active"
                    type="checkbox"
                    checked={selectedIsActive}
                    onChange={(event) =>
                      setSelectedIsActive(event.target.checked)
                    }
                    disabled={isSaving}
                    className="size-5 shrink-0"
                  />
                </div>

                {/* Allowed Origins */}
                <div className="mt-5">
                  <label className="font-semibold" htmlFor="api-key-origins">
                    Allowed Origins
                  </label>

                  <p className="text-sm text-muted-foreground mt-1">
                    Websites allowed to call the API with this key from the
                    browser. One per line, for example https://example.com,
                    https://*.example.com, or http://localhost:5173. Leave empty
                    to only allow server-to-server requests.
                  </p>

                  <textarea
                    id="api-key-origins"
                    name="allowedOrigins"
                    rows={4}
                    value={selectedOrigins}
                    onChange={(event) => setSelectedOrigins(event.target.value)}
                    disabled={isSaving}
                    spellCheck={false}
                    placeholder="https://example.com"
                    className="
                      block w-full mt-2
                      rounded-lg
                      border-[0.1rem] border-b-[0.2rem]
                      border-settings-input-border
                      bg-settings-input
                      px-3 py-2
                      font-mono text-sm
                      disabled:opacity-50
                    "
                  />
                </div>

                <div className="flex justify-end gap-2 mt-5">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={cancelEdit}
                    className="
                      rounded-lg
                      border border-panel-divider
                      px-4 py-2
                      transition-opacity
                      disabled:opacity-50
                      opacity-75 hover:opacity-100
                    "
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="
                      rounded-lg
                      border border-save-button-border
                      bg-save-button
                      px-4 py-2
                      text-save-button-foreground
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mt-4">
                <div>
                  <p className="text-sm text-muted-foreground">Key Name</p>
                  <p className="font-medium mt-1">{apiKeyData.name}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Availability</p>
                  <p className="font-medium mt-1">
                    {apiKeyData.isActive ? "Enabled" : "Disabled"}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-sm text-muted-foreground">Allowed Origins</p>

                  {apiKeyData.allowedOrigins.length > 0 ? (
                    <ul className="mt-1 space-y-1">
                      {apiKeyData.allowedOrigins.map((origin) => (
                        <li key={origin} className="font-mono text-sm break-all">
                          {origin}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-medium mt-1">
                      None (browser requests are blocked)
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-panel-border my-6" />

          {/* Activity */}
          <div>
            <h2 className="text-xl font-semibold">Activity</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mt-4">
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="mt-1">
                  {formatDateTime(apiKeyData.createdAt, "date")}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Last Updated</p>
                <p className="mt-1">
                  {formatDateTime(apiKeyData.updatedAt, "date")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="border border-danger-zone-border bg-danger-zone rounded-xl shadow-danger-zone-border shadow-sm p-5 mt-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-danger-zone-title">
                Delete API Key
              </h2>

              <p className="text-sm text-danger-zone-foreground mt-1">
                Permanently delete this API key. Any application using it will
                immediately lose access.
              </p>
            </div>

            <button
              type="button"
              className="
                shrink-0
                rounded-lg
                border border-danger-zone-border
                bg-danger-zone-button
                px-4 py-2
                font-medium text-danger-zone-title
                transition-opacity
                opacity-75 hover:opacity-100
              "
              onClick={() => setClickedDelete(true)}
            >
              Delete API Key
            </button>
          </div>
        </section>

        {/* Delete Modal */}
        {clickedDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5">
            <div className="w-full max-w-[500px] rounded-xl border border-panel-divider bg-panel p-5">
              <div className="flex justify-between items-start gap-5">
                <div>
                  <h2 className="text-xl font-semibold">Delete API Key?</h2>
                  <p className="text-muted-foreground mt-1">
                    This action cannot be undone.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close delete API key modal"
                  disabled={loadingDelete}
                  className="p-1"
                  onClick={() => {
                    setClickedDelete(false);
                    setDeleteVerification("");
                  }}
                >
                  <X size={22} aria-hidden="true" />
                </button>
              </div>

              <form
                className="mt-5"
                onSubmit={handleDelete}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                  }
                }}
              >
                <p className="text-sm text-muted-foreground">
                  To confirm, type the API key name:
                </p>

                <p className="font-semibold mt-1 break-all">{apiKeyData.name}</p>

                <input
                  id="delete-api-key"
                  name="delete-api-key"
                  type="text"
                  value={deleteVerification}
                  onChange={(event) => setDeleteVerification(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  disabled={loadingDelete}
                  className="
                    w-full mt-3
                    rounded-lg
                    border border-settings-input-border
                    bg-settings-input
                    px-3 py-2
                    disabled:opacity-50
                  "
                />

                <div className="flex justify-end gap-2 mt-5">
                  <button
                    type="button"
                    disabled={loadingDelete}
                    className="
                      rounded-lg
                      border border-panel-divider
                      px-4 py-2
                      disabled:opacity-50
                      opacity-75 hover:opacity-100 transition-opacity
                    "
                    onClick={() => {
                      setClickedDelete(false);
                      setDeleteVerification("");
                    }}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      deleteVerification !== apiKeyData.name || loadingDelete
                    }
                    className="
                      rounded-lg
                      border border-danger-zone-border
                      bg-danger-zone-button
                      px-4 py-2
                      font-medium text-danger-zone-title
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {loadingDelete ? "Deleting..." : "Delete API Key"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-error-box-foreground"
          >
            {errorMessage}
          </p>
        )}
      </div>
    </motion.section>
  );
}
