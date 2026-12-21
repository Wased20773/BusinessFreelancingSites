"use client";

import "../../page.css";
import { cardMotion, fadeInMotion } from "@/components/motion/listMotion";
import AddOnGroupCard from "@/components/ui/addOns/AddOnGroupCard";
import AddOnGroupsSkeleton from "@/components/ui/addOns/AddOnGroupsSkeleton";
import IsSyncedCheckbox from "@/components/ui/IsSyncedCheckbox";
import PageHeading from "@/components/ui/PageHeader";
import PageState from "@/components/ui/PageState";
import RequiredField from "@/components/ui/RequiredField";
import {
  createAddOnGroup,
  getAddOnGroups,
  moveAddOnGroup,
} from "@/lib/api/addOns";
import { requestError } from "@/lib/api/requestError";
import { ACCESS_LEVEL, type AddOnGroupJson } from "@/types/types";
import { Plus } from "lucide-react";
import { motion } from "motion/react";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { type SubmitEvent, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

/*
 *   The location's add-ons, sorted into groups. Groups and add-ons are
 *   created and edited right on this page. Items pick from them in the
 *   item form. See docs/add-ons-plan.md.
 **/
export default function AddOnsPage() {
  const params = useParams<{ businessId: string; locationId: string }>();
  const { businessId, locationId } = params;
  const { data: session, status } = useSession();

  const [groups, setGroups] = useState<AddOnGroupJson[]>([]);
  // isFetching: the groups are loading (shows placeholder cards).
  // isLoading: a link was clicked and the next page is opening.
  const [isFetching, setIsFetching] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [movingGroupId, setMovingGroupId] = useState<string | null>(null);

  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [isSavingGroup, setIsSavingGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupSynced, setGroupSynced] = useState(false);

  const accessLevel = session?.user?.accessLevel;
  const canManage =
    accessLevel === ACCESS_LEVEL.owner || accessLevel === ACCESS_LEVEL.admin;
  const canView =
    canManage ||
    accessLevel === ACCESS_LEVEL.staff ||
    accessLevel === ACCESS_LEVEL.developer;

  const reload = useCallback(async () => {
    setGroups(await getAddOnGroups(businessId, locationId));
  }, [businessId, locationId]);

  useEffect(() => {
    async function load() {
      setIsFetching(true);
      setErrorMessage(null);

      try {
        await toast
          .promise(reload(), {
            loading: "Loading add-ons...",
            success: "Add-ons loaded.",
            error: requestError("Failed to load add-ons."),
          })
          .unwrap();
      } catch (error) {
        console.error("Error loading add-ons:", error);
        setErrorMessage("Failed to load add-ons.");
      } finally {
        setIsFetching(false);
      }
    }

    if (status === "authenticated" && canView) void load();
  }, [status, canView, reload]);

  async function handleCreateGroup(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!groupName.trim()) return;

    setIsSavingGroup(true);

    try {
      await toast
        .promise(
          createAddOnGroup(businessId, locationId, {
            name: groupName.trim(),
            isSynced: groupSynced,
          }),
          {
            loading: "Creating group...",
            success: "Group created.",
            error: requestError("Failed to create group."),
          },
        )
        .unwrap();

      await reload();
      setGroupName("");
      setGroupSynced(false);
      setIsCreatingGroup(false);
    } catch (error) {
      console.error("Error creating add-on group:", error);
    } finally {
      setIsSavingGroup(false);
    }
  }

  async function handleMoveGroup(groupId: string, direction: "up" | "down") {
    setMovingGroupId(groupId);

    try {
      await toast
        .promise(moveAddOnGroup(businessId, locationId, groupId, direction), {
          loading: direction === "up" ? "Moving group up" : "Moving group down",
          success: "Group order updated",
          error: requestError("Failed to move group."),
        })
        .unwrap();

      await reload();
    } catch (error) {
      console.error("Error moving add-on group:", error);
    } finally {
      setMovingGroupId(null);
    }
  }

  const pageState = PageState({
    status,
    isLoading,
    canView,
    pageTitle: "Add-ons",
    reason: "Your current access level does not include dashboard menu access.",
  });

  if (pageState) return pageState;

  return (
    <motion.section
      {...fadeInMotion}
      aria-labelledby="add-ons-heading"
      className="relative mx-auto max-w-[1000px]"
    >
      <PageHeading
        path={`/businesses/${businessId}/locations/${locationId}/dashboard/menu`}
        ariaLabel="Return to menu"
        setIsLoading={setIsLoading}
        headingId="add-ons-heading"
        heading="Go Back"
      />

      <div className="mt-6 space-y-5 p-5 pt-0">
        <header>
          <h2 className="text-2xl font-semibold">Add-ons</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Extras that add to an item&apos;s price, such as toppings or sauces.
            Make them here, sorted into groups, then pick the ones each item
            offers in the item&apos;s form.
          </p>
        </header>

        {canManage && (
          <motion.div
            {...cardMotion(0)}
            // The form's look while creating; otherwise a plain panel with the button.
            className={`rounded-2xl border p-4 shadow-sm ${
              isCreatingGroup
                ? "border-form-border bg-form-background text-form-foreground"
                : "border-panel-border bg-panel"
            }`}
          >
            {isCreatingGroup ? (
              <form onSubmit={handleCreateGroup}>
                <fieldset disabled={isSavingGroup} className="space-y-3">
                  <div>
                    <label
                      htmlFor="new-group-name"
                      className="text-sm font-medium"
                    >
                      Group name
                      <RequiredField />
                    </label>
                    <input
                      id="new-group-name"
                      type="text"
                      placeholder="Sauces"
                      value={groupName}
                      onChange={(event) => setGroupName(event.target.value)}
                      className="mt-1 block w-full min-w-0 rounded-lg form-input px-3 py-2"
                      autoFocus
                    />
                  </div>

                  <IsSyncedCheckbox
                    hasSyncGroup={true}
                    htmlFor="new-group-sync"
                    inputName="new-group-sync"
                    isSynced={groupSynced}
                    setIsSynced={setGroupSynced}
                    isSaving={isSavingGroup}
                    description="All locations will get their own version of this group and will stay in sync between updates"
                  />

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={!groupName.trim()}
                      className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-semibold text-save-button-foreground opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50"
                    >
                      {isSavingGroup ? "Creating..." : "Create group"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCreatingGroup(false)}
                      className="rounded-lg border border-form-border px-4 py-2 text-sm opacity-75 transition-opacity hover:opacity-100"
                    >
                      Cancel
                    </button>
                  </div>
                </fieldset>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsCreatingGroup(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-form-button px-3 py-2 text-sm font-medium text-form-button-foreground opacity-75 transition-opacity hover:opacity-100"
              >
                <Plus size={14} />
                Create group
              </button>
            )}
          </motion.div>
        )}

        {isFetching ? (
          <AddOnGroupsSkeleton canManage={canManage} />
        ) : errorMessage ? (
          <p role="alert" className="text-error-box-foreground">
            {errorMessage}
          </p>
        ) : groups.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-panel-divider bg-panel p-6 text-center text-sm text-muted-foreground">
            {canManage
              ? "No add-on groups yet. Create a group, such as Sauces or Toppings, then add its add-ons."
              : "This location has no add-ons yet."}
          </p>
        ) : (
          groups.map((group, index) => (
            <motion.div
              key={group.id}
              layout="position"
              {...cardMotion(index + 1)}
            >
              <AddOnGroupCard
                businessId={businessId}
                locationId={locationId}
                group={group}
                canManage={canManage}
                isFirst={index === 0}
                isLast={index === groups.length - 1}
                isMoving={movingGroupId !== null}
                onMove={handleMoveGroup}
                onChanged={reload}
              />
            </motion.div>
          ))
        )}
      </div>
    </motion.section>
  );
}
