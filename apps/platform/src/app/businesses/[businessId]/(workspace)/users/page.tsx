"use client";

import Image from "next/image";
import GoogleLogoIcon from "@/components/icons/google-logo.svg";
import "../page.css";
import ArrowIcon from "@/components/icons/arrow";
import Link from "next/link";
import Divider from "@/components/layout/Divider";
import { useEffect, useState } from "react";
import { type BusinessUserJson } from "@/types/types";
import axios from "axios";
import { toast } from "sonner";
import ActionItem from "@/components/ui/ActionItem";
import { getBusinessUsers } from "@/lib/api/users";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import PageState from "@/components/ui/PageState";
import Skeleton, { SkeletonRows } from "@/components/ui/Skeleton";
import { motion } from "motion/react";
import { listRowMotion } from "@/components/motion/listMotion";

const MotionLink = motion.create(Link);
import { CircleUserRound, KeyRound, Search, Star } from "lucide-react";

const USERS_PER_PAGE = 5;

export default function UsersPage() {
  const params = useParams<{
    businessId: string;
  }>();

  const businessId = params.businessId;

  const [businessUserData, setBusinessUserData] = useState<BusinessUserJson[]>(
    [],
  );

  // isFetching: the members are loading (shows the skeleton rows).
  // isLoading: a link was clicked and the next page is opening.
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [visibleUsers, setVisibleUsers] = useState<number>(USERS_PER_PAGE);

  const { data: session, status } = useSession();
  const currentAccessLevel = session?.user?.accessLevel;
  const canManageMembers =
    currentAccessLevel === "owner" || currentAccessLevel === "admin";
  const canViewMembers =
    canManageMembers ||
    currentAccessLevel === "staff" ||
    currentAccessLevel === "developer";

  useEffect(() => {
    async function getBusinessUserData() {
      setIsFetching(true);
      setErrorMessage(null);

      try {
        const usersToast = toast.promise<BusinessUserJson[]>(
          getBusinessUsers(businessId),
          {
            loading: "Loading business users...",
            success: "Users loaded.",
            error: (error) => {
              if (axios.isAxiosError<{ error?: string }>(error)) {
                return {
                  message: "Failed to load business users.",
                  description:
                    error.response?.data?.error ??
                    `Status code: ${error.response?.status ?? "No response"}`,
                };
              }

              return {
                message: "Unexpected error.",
                description:
                  "Something went wrong while loading the business users.",
              };
            },
          },
        );

        const data: BusinessUserJson[] = await usersToast.unwrap();

        setBusinessUserData(data);
      } catch (error) {
        console.error("Error in Business User's page:", error);

        if (axios.isAxiosError<{ error?: string }>(error)) {
          setErrorMessage(
            error.response?.data?.error ?? "Failed to load business user data.",
          );
        } else {
          setErrorMessage("Failed to load business user data.");
        }
      } finally {
        setIsFetching(false);
      }
    }

    if (status === "authenticated" && canViewMembers) {
      void getBusinessUserData();
    }
  }, [businessId, status, canViewMembers]);

  const pageState = PageState({
    status,
    isLoading,
    canView: canViewMembers,
    pageTitle: "Members",
    reason: "Your current access level does not include members access.",
  });

  if (pageState) {
    return pageState;
  }

  if (errorMessage) {
    return <p className="p-5">{errorMessage}</p>;
  }

  return (
    <section
      className="mx-auto max-w-[1000px] p-5"
      aria-labelledby="users-heading"
    >
      <div className="mb-6">
        <h1 id="users-heading" className="text-3xl font-semibold">
          Members
        </h1>

        <p className="mt-1 text-muted-foreground">
          {canManageMembers
            ? "Manage the people who have access to this business."
            : "View the people who have access to this business."}
        </p>
      </div>

      <div className="space-y-5">
        {canManageMembers && (
          <nav
            aria-label="Member actions"
            className="overflow-hidden rounded-2xl border border-panel-border bg-panel p-3 shadow-sm"
          >
            <ActionItem
              href={`/businesses/${businessId}/users/access-level`}
              icon={KeyRound}
              label="Access Levels"
              setIsLoading={setIsLoading}
            />

            <Divider />

            <ActionItem
              href={`/businesses/${businessId}/users/search`}
              icon={Search}
              label="Add Member"
              setIsLoading={setIsLoading}
            />
          </nav>
        )}

        <section
          aria-labelledby="business-members-heading"
          className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-panel-divider px-5 py-4 sm:px-6">
            <div>
              <h2
                id="business-members-heading"
                className="text-lg font-semibold"
              >
                Business Members
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {canManageMembers
                  ? "View and manage member access for this business."
                  : "View members and their assigned access levels."}
              </p>
            </div>

            {isFetching ? (
              <Skeleton className="h-7 w-24 rounded-lg" />
            ) : (
              <span className="rounded-lg bg-member-count px-2.5 py-1 text-sm tabular-nums">
                {businessUserData.length}{" "}
                {businessUserData.length === 1 ? "member" : "members"}
              </span>
            )}
          </div>

          <div className="px-5 py-5 sm:px-6">
            {isFetching ? (
              <SkeletonRows rows={3} label="Loading members" />
            ) : businessUserData.length === 0 ? (
              <div className="rounded-lg border border-dashed border-panel-divider bg-muted px-5 py-8 text-center">
                <p className="font-semibold">No members found</p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {canManageMembers
                    ? "Add a member by searching for their email address."
                    : "There are no other members attached to this business."}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {businessUserData.slice(0, visibleUsers).map((businessUser, index) => {
                  // Rows from "Load More" stagger as their own group, not after the earlier ones.
                  const rowMotion = listRowMotion(index % USERS_PER_PAGE);
                  const memberContent = (
                    <>
                      {/* No photo: a lucide icon that follows the text color */}
                      {businessUser.user?.image ? (
                        <Image
                          className="shrink-0 rounded-full border border-panel-divider"
                          src={businessUser.user.image}
                          alt="Profile picture"
                          width={40}
                          height={40}
                        />
                      ) : (
                        <CircleUserRound
                          className="shrink-0"
                          size={40}
                          strokeWidth={1.25}
                          aria-label="Profile picture"
                        />
                      )}

                      <div className="min-w-0">
                        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="truncate text-sm font-medium">
                            {businessUser.user?.name || "Missing name"}
                          </p>

                          {/* The payer badge: who covers the business's plan. */}
                          {businessUser.isPayer && (
                            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-payer-badge-border bg-payer-badge px-2 py-0.5 text-xs font-medium text-payer-badge-foreground">
                              <Star
                                size={12}
                                className="fill-payer-badge-icon text-payer-badge-icon"
                              />
                              Pays for plan
                            </span>
                          )}
                        </div>

                        <div className="mt-1 flex min-w-0 items-center gap-2">
                          <Image
                            src={GoogleLogoIcon}
                            alt="Google account provider"
                            width={14}
                            height={14}
                          />

                          <span className="truncate text-sm text-muted-foreground">
                            {businessUser.user?.email || "Missing email"}
                          </span>
                        </div>
                      </div>

                      <span className="rounded-md bg-member-role px-2 py-1 text-xs font-medium capitalize">
                        {businessUser.role?.accessLevel || "Missing role"}
                      </span>
                    </>
                  );

                  // The pinned payer row gets a soft golden highlight.
                  const rowStyle = businessUser.isPayer
                    ? "border-payer-row-border bg-payer-row"
                    : "border-panel-border";

                  if (canManageMembers) {
                    return (
                      <MotionLink
                        key={businessUser.id}
                        {...rowMotion}
                        href={`/businesses/${businessId}/users/${
                          businessUser.user?.id || "not-found"
                        }`}
                        className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-2 transition-colors hover:bg-muted ${rowStyle}`}
                        onClick={() => setIsLoading(true)}
                      >
                        {memberContent}
                      </MotionLink>
                    );
                  }

                  return (
                    <motion.div
                      key={businessUser.id}
                      {...rowMotion}
                      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-2 ${rowStyle}`}
                    >
                      {memberContent}
                    </motion.div>
                  );
                })}

                {visibleUsers < businessUserData.length && (
                  <button
                    className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-panel-divider py-2 text-sm font-medium opacity-75 transition-opacity hover:opacity-100"
                    type="button"
                    onClick={() =>
                      setVisibleUsers((current) => current + USERS_PER_PAGE)
                    }
                  >
                    <span>Load More</span>
                    <ArrowIcon direction="down" size={16} />
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
