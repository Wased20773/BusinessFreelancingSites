"use client";

import GoogleLogoIcon from "@/components/icons/google-logo.svg";
import { CircleUserRound, Plus, Search } from "lucide-react";
import { addUserToBusiness, searchForUser } from "@/lib/api/users";
import { type BusinessUserJson, type UserJson } from "@/types/types";

import axios from "axios";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";
import { planLimitAction } from "@/lib/api/planLimitAction";

import "../../page.css";
import PageState from "@/components/ui/PageState";
import FormPageSkeleton from "@/components/ui/FormPageSkeleton";
import { motion } from "motion/react";
import { fadeInMotion } from "@/components/motion/listMotion";
import PageHeading from "@/components/ui/PageHeader";

export default function SearchPage() {
  const params = useParams<{
    businessId: string;
  }>();

  const businessId = params.businessId;

  const { data: session, status } = useSession();

  const [searchData, setSearchData] = useState<UserJson | null>(null);

  // isSearching: a search is running. isLoading: a link was clicked.
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [addingUserEmail, setAddingUserEmail] = useState<string | null>(null);

  const currentAccessLevel = session?.user?.accessLevel;
  const canAccessSearch =
    currentAccessLevel === "owner" || currentAccessLevel === "admin";

  async function searchUser(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const email = formData.get("email");

    if (typeof email !== "string" || !email.trim()) {
      return;
    }

    const normalizedEmail = email.trim();

    setIsSearching(true);
    setSearchData(null);
    setErrorMessage(null);
    setHasSearched(false);

    try {
      const searchToast = toast.promise<UserJson>(
        searchForUser(businessId, {
          email: normalizedEmail,
        }),
        {
          loading: "Searching for user...",
          success: "User found.",
          error: (error) => {
            if (
              axios.isAxiosError<{
                error?: string;
              }>(error)
            ) {
              if (error.response?.status === 404) {
                return {
                  message: "No user found.",
                  description:
                    "Check the email address and try again. The user may already belong to a business.",
                };
              }
              return {
                message: "Failed to search for a user.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }
            return {
              message: "Unexpected error.",
              description: "Something went wrong while searching for a user.",
            };
          },
        },
      );

      const data = await searchToast.unwrap();

      setSearchData(data);
      setHasSearched(true);
    } catch (error) {
      console.error("Error in Search page:", error);

      setSearchData(null);
      setHasSearched(true);

      if (
        axios.isAxiosError<{
          error?: string;
        }>(error)
      ) {
        if (error.response?.status === 404) {
          setErrorMessage("No user found.");
        } else {
          setErrorMessage(
            error.response?.data?.error ?? "Failed to search for a user.",
          );
        }
      } else {
        setErrorMessage("Failed to search for a user.");
      }
    } finally {
      setIsSearching(false);
    }
  }

  async function addUser(email: string) {
    if (addingUserEmail) {
      return;
    }

    setAddingUserEmail(email);

    try {
      const addToast = toast.promise<BusinessUserJson>(
        addUserToBusiness(businessId, email),
        {
          loading: "Adding user to business...",
          success: (data) => ({
            message: "User added.",
            description: `${
              data.user?.name ?? data.user?.email ?? "The user"
            } has the default ${data.role?.accessLevel ?? "staff"} access.`,
          }),
          error: (error) => {
            if (
              axios.isAxiosError<{
                error?: string;
              }>(error)
            ) {
              return {
                message: "Failed to add user.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
                ...planLimitAction(error, businessId),
              };
            }
            return {
              message: "Unexpected error.",
              description:
                "Something went wrong while adding the user to the business.",
            };
          },
        },
      );

      await addToast.unwrap();

      /*
       * Remove the result after the user
       * has been successfully added so
       * they cannot be submitted again.
       */
      setSearchData(null);
      setErrorMessage(null);
      setHasSearched(false);
    } catch (error) {
      console.error("Failed to add user to business:", error);
    } finally {
      setAddingUserEmail(null);
    }
  }

  // The session is still being checked.
  if (status === "loading") {
    return (
      <FormPageSkeleton
        label="Loading add member form"
        fields={["input"]}
        showDelete={false}
      />
    );
  }

  const pageState = PageState({
    status,
    isLoading,
    canView: canAccessSearch,
    pageTitle: "Adding People",
    reason:
      "Your current access level denies access to adding people to the business.",
  });

  if (pageState) {
    return pageState;
  }

  return (
    <motion.section
      {...fadeInMotion}
      className="relative max-w-[1000px] mx-auto"
      aria-labelledby="search-heading"
    >
      {/* Heading */}
      <PageHeading
        path={`/businesses/${businessId}/users`}
        ariaLabel="Return to members"
        setIsLoading={setIsLoading}
        headingId="search-heading"
        heading="Add Member"
      />

      <div className="p-5 pt-0">
        <p className="text-muted-foreground mt-2">
          Search for an existing account and add them to this business.
        </p>

        {/* Search */}
        <section className="border border-panel-border rounded-xl shadow-sm mt-6 p-5 bg-panel">
          <div className="mb-5">
            <h2 className="text-xl font-semibold">Find By Email</h2>

            <p className="text-sm text-muted-foreground mt-1">
              Accounts are uniquely identified by their email address.
            </p>
          </div>

          <form
            className="flex items-stretch gap-2"
            role="search"
            onSubmit={searchUser}
          >
            <input
              id="user-email"
              name="email"
              className="
                min-w-0 flex-1
                rounded-lg
                border-[0.1rem]
                border-b-[0.2rem]
                border-settings-input-border
                bg-settings-input
                px-3 py-2
                disabled:opacity-50
              "
              type="email"
              placeholder="user@email.com"
              autoComplete="email"
              aria-label="User email address"
              required
              disabled={isSearching}
            />

            <button
              type="submit"
              aria-label="Search for user"
              disabled={isSearching}
              className="
                flex
                items-center
                justify-center
                rounded-lg
                border
                border-panel-divider
                px-4
                transition-opacity
                disabled:cursor-not-allowed
                disabled:opacity-50
                opacity-75 hover:opacity-100
              "
            >
              <Search size={20} aria-hidden="true" />
            </button>
          </form>

          {/* Result */}
          <motion.div
            key={searchData?.id ?? (hasSearched ? "no-result" : "empty")}
            {...fadeInMotion}
            className="border-t border-panel-border mt-5 pt-5"
          >
            {searchData ? (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Search Result
                </p>

                <div
                  className="
                    grid
                    grid-cols-[auto_minmax(0,1fr)_auto]
                    items-center
                    gap-3
                    border
                    border-panel-border
                    rounded-lg
                    p-3
                  "
                >
                  {/* Profile */}
                  {/* No photo: a lucide icon that follows the text color */}
                  {searchData.image ? (
                    <Image
                      className="rounded-full border border-panel-divider shrink-0"
                      src={searchData.image}
                      alt="Profile picture"
                      width={42}
                      height={42}
                    />
                  ) : (
                    <CircleUserRound
                      className="shrink-0"
                      size={42}
                      strokeWidth={1.25}
                      aria-label="Profile picture"
                    />
                  )}

                  {/* Account */}
                  <div className="min-w-0">
                    <p className="font-medium truncate">
                      {searchData.name || "Unnamed Account"}
                    </p>

                    <div className="flex items-center gap-1.5 mt-1 min-w-0">
                      <Image
                        src={GoogleLogoIcon}
                        alt="Google account provider"
                        width={14}
                        height={14}
                      />

                      <span className="text-sm text-muted-foreground truncate">
                        {searchData.email}
                      </span>
                    </div>
                  </div>

                  {/* Add */}
                  <button
                    type="button"
                    className="
                      flex
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-panel-divider
                      p-2
                      transition-opacity
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                      opacity-75 hover:opacity-100
                    "
                    aria-label={`Add ${searchData.email}`}
                    disabled={addingUserEmail !== null}
                    onClick={() => void addUser(searchData.email)}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>

                <p className="text-sm text-muted-foreground mt-2">
                  New members are added with Staff access by default.
                </p>
              </div>
            ) : hasSearched ? (
              <div className="py-8 text-center">
                <p className="font-medium">No account found</p>

                <p className="text-sm text-muted-foreground mt-1">
                  {errorMessage ??
                    "Check the email address and try your search again."}
                </p>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="font-medium">Search for an account</p>

                <p className="text-sm text-muted-foreground mt-1">
                  Enter an email address above to get started.
                </p>
              </div>
            )}
          </motion.div>
        </section>
      </div>
    </motion.section>
  );
}
