"use client";

import RequiredField from "@/components/ui/RequiredField";
import { formatDateTime } from "@/lib/time/formatDateTime";
import axios from "axios";
import Image from "next/image";
import { Pencil } from "lucide-react";
import { SubmitEvent, useEffect, useState } from "react";
import DetailPageSkeleton from "@/components/ui/DetailPageSkeleton";
import { motion } from "motion/react";
import { fadeInMotion } from "@/components/motion/listMotion";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { UserJson } from "@/types/types";
import Divider from "@/components/layout/Divider";
import ThemePreferences from "@/components/ui/settings/ThemePreferences";

export default function AccountPage() {
  const { update } = useSession();

  const [accountData, setAccountData] = useState<UserJson | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Name
  const [name, setName] = useState<string>("");
  const [isEditingName, setIsEditingName] = useState<boolean>(false);
  const [isSavingName, setIsSavingName] = useState<boolean>(false);
  const [nameError, setNameError] = useState<string | null>(null);

  // Username
  const [username, setUsername] = useState<string>("");
  const [isEditingUsername, setIsEditingUsername] = useState<boolean>(false);
  const [isSavingUsername, setIsSavingUsername] = useState<boolean>(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);

  useEffect(() => {
    async function getAccountData() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const accountToast = toast.promise<UserJson>(
          axios.get<UserJson>("/api/account").then((response) => response.data),
          {
            loading: "Loading account...",
            success: "Account loaded.",
            error: (error) => {
              if (axios.isAxiosError<{ error?: string }>(error)) {
                return {
                  message: "Failed to load account.",
                  description:
                    error.response?.data?.error ??
                    `Status code: ${error.response?.status ?? "No response"}`,
                };
              }

              return {
                message: "Unexpected error.",
                description: "Something went wrong while loading your account.",
              };
            },
          },
        );

        const data = await accountToast.unwrap();

        setAccountData(data);
        setName(data.name ?? "");
        setUsername(data.username ?? "");
      } catch (error) {
        console.error("Error loading account:", error);

        if (axios.isAxiosError<{ error?: string }>(error)) {
          setErrorMessage(
            error.response?.data?.error ?? "Failed to load account.",
          );
        } else {
          setErrorMessage("Failed to load account.");
        }
      } finally {
        setIsLoading(false);
      }
    }

    void getAccountData();
  }, []);

  async function handleNameSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!accountData) return;

    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("A name is required.");
      return;
    }

    if (trimmedName === (accountData.name ?? "")) {
      setIsEditingName(false);
      return;
    }

    setIsSavingName(true);
    setNameError(null);

    try {
      const updateToast = toast.promise<UserJson>(
        axios
          .patch<UserJson>("/api/account", {
            name: trimmedName,
          })
          .then((response) => response.data),
        {
          loading: "Updating name...",
          success: "Name updated.",
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to update name.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description: "Something went wrong while updating your name.",
            };
          },
        },
      );

      const updatedAccount = await updateToast.unwrap();

      setAccountData(updatedAccount);
      setName(updatedAccount.name ?? "");

      /*
       * Refresh the Auth.js session so any
       * navigation using session.user.name
       * updates immediately.
       *
       * Pass an object: update() with nothing only re-reads the old cookie
       * and keeps the old name. With one, auth.ts re-reads it.
       */
      await update({});

      setIsEditingName(false);
    } catch (error) {
      console.error("Error updating account name:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setNameError(
          error.response?.data?.error ?? "Failed to update your name.",
        );
      } else {
        setNameError("Failed to update your name.");
      }
    } finally {
      setIsSavingName(false);
    }
  }

  async function handleUsernameSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!accountData) return;

    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      setUsernameError("A username is required.");
      return;
    }

    if (trimmedUsername === (accountData.username ?? "")) {
      setIsEditingUsername(false);
      return;
    }

    setIsSavingUsername(true);
    setUsernameError(null);

    try {
      const updateToast = toast.promise<UserJson>(
        axios
          .patch<UserJson>("/api/account", {
            username: trimmedUsername,
          })
          .then((response) => response.data),
        {
          loading: "Updating username...",
          success: "Username updated.",
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to update username.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description: "Something went wrong while updating your username.",
            };
          },
        },
      );

      const updatedAccount = await updateToast.unwrap();

      setAccountData(updatedAccount);
      setUsername(updatedAccount.username ?? "");

      setIsEditingUsername(false);
    } catch (error) {
      console.error("Error updating username:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setUsernameError(
          error.response?.data?.error ?? "Failed to update your username.",
        );
      } else {
        setUsernameError("Failed to update your username.");
      }
    } finally {
      setIsSavingUsername(false);
    }
  }

  function cancelNameEdit() {
    if (!accountData) return;

    setName(accountData.name ?? "");
    setNameError(null);
    setIsEditingName(false);
  }

  function cancelUsernameEdit() {
    if (!accountData) return;

    setUsername(accountData.username ?? "");
    setUsernameError(null);
    setIsEditingUsername(false);
  }

  if (isLoading) {
    return (
      <DetailPageSkeleton
        label="Loading account"
        sections={[1, 1, 1]}
        hasBackLink={false}
        showAvatar
        showPreferences
        showDanger
      />
    );
  }

  if (errorMessage) {
    return <p className="p-5">{errorMessage}</p>;
  }

  if (!accountData) {
    return <p className="p-5">Account could not be found.</p>;
  }

  return (
    <motion.section
      {...fadeInMotion}
      className="mx-auto max-w-[1000px] p-5"
      aria-labelledby="account-heading"
    >
      <div className="mb-6">
        <h1 id="account-heading" className="text-3xl font-semibold">
          Account
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your personal account information.
        </p>
      </div>

      {/* Profile and account details */}
      <section className="rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          {accountData.image ? (
            <Image
              src={accountData.image}
              alt="Account profile"
              width={64}
              height={64}
              className="shrink-0 rounded-full border border-panel-divider"
            />
          ) : (
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full border border-panel-divider bg-muted text-xl font-semibold">
              {(accountData.name ?? accountData.email).charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">
              {accountData.name ?? "Unnamed Account"}
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {accountData.email}
            </p>
          </div>
        </div>

        <Divider />

        {/* Name */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">Name</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                This name is displayed throughout the platform as your account
                identity.
              </p>
            </div>

            {!isEditingName && (
              <button
                type="button"
                aria-label="Edit account name"
                className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
                onClick={() => setIsEditingName(true)}
              >
                <Pencil size={20} aria-hidden="true" />
              </button>
            )}
          </div>

          {isEditingName ? (
            <form className="mt-4 rounded-lg border border-form-border bg-form-background p-4 text-form-foreground" onSubmit={handleNameSubmit}>
              <label
                className="font-medium"
                htmlFor="account-name"
              >
                Name <RequiredField />
              </label>
              <input
                id="account-name"
                name="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isSavingName}
                required
                className="mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50"
              />

              {nameError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
                >
                  {nameError}
                </p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isSavingName}
                  onClick={cancelNameEdit}
                  className="rounded-lg border border-form-border px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50 opacity-75 hover:opacity-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingName ||
                    !name.trim() ||
                    name.trim() === (accountData.name ?? "")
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
                {accountData.name ?? "Not set"}
              </p>
            </div>
          )}
        </div>

        <Divider />

        {/* Username */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold">
                Username
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your username provides another way to identify your account
                within the platform.
              </p>
            </div>

            {!isEditingUsername && (
              <button
                type="button"
                aria-label="Edit username"
                className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
                onClick={() => setIsEditingUsername(true)}
              >
                <Pencil size={20} aria-hidden="true" />
              </button>
            )}
          </div>

          {isEditingUsername ? (
            <form className="mt-4 rounded-lg border border-form-border bg-form-background p-4 text-form-foreground" onSubmit={handleUsernameSubmit}>
              <label
                className="font-medium"
                htmlFor="account-username"
              >
                Username <RequiredField />
              </label>
              <input
                id="account-username"
                name="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                disabled={isSavingUsername}
                required
                className="mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50"
              />

              {usernameError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-sm text-error-box-foreground"
                >
                  {usernameError}
                </p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isSavingUsername}
                  onClick={cancelUsernameEdit}
                  className="rounded-lg border border-form-border px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50 opacity-75 hover:opacity-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isSavingUsername ||
                    !username.trim() ||
                    username.trim() === (accountData.username ?? "")
                  }
                  className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingUsername ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">Current Username</p>
              <p className="mt-1 font-medium">
                {accountData.username ?? "Not set"}
              </p>
            </div>
          )}
        </div>

        <Divider />

        {/* Account Information */}
        <div>
          <h2 className="text-base font-semibold">
            Account Information
          </h2>

          <dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium text-muted-foreground">Email</dt>
              <dd className="mt-1 break-all">
                {accountData.email}
              </dd>
            </div>

            <div>
              <dt className="font-medium text-muted-foreground">Account Created</dt>
              <dd className="mt-1">
                {formatDateTime(accountData.createdAt, "date")}
              </dd>
            </div>

            <div>
              <dt className="font-medium text-muted-foreground">Last Updated</dt>
              <dd className="mt-1">
                {formatDateTime(accountData.updatedAt, "date")}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Theme (saved on this device) */}
      <ThemePreferences />

      {/* Account deletion */}
      <section className="mt-5 rounded-2xl border border-danger-zone-border bg-danger-zone p-5 shadow-danger-zone-border shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-danger-zone-title">
              Delete Account
            </h2>
            <p className="mt-1 text-sm text-danger-zone-title">
              Permanently delete your account and associated personal data.
            </p>
            <p className="mt-1 text-sm text-danger-zone-foreground">
              Account deletion is not available yet.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="shrink-0 cursor-not-allowed rounded-lg border border-danger-zone-border bg-danger-zone-button px-4 py-2 text-sm font-medium text-danger-zone-foreground opacity-60"
          >
            Delete Account
          </button>
        </div>
      </section>
    </motion.section>
  );
}
