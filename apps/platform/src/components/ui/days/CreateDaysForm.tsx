"use client";

import ArrowIcon from "@/components/icons/arrow";
import DayStatus from "./DayStatus";
import type { LocationJson } from "@/types/types";
import { CalendarDays, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";

type CreateDaysFormProps = {
  locationData: LocationJson;
  hasMultipleLocations: boolean;
  isActivatingDays: boolean;
  isDeleting: boolean;
  canManage: boolean;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  activateBusinessDays: (isSynced: boolean) => Promise<void>;
  handleRemoveBusinessDays: () => Promise<void>;
};

export default function CreateDaysForm({
  locationData,
  hasMultipleLocations,
  isActivatingDays,
  isDeleting,
  canManage,
  setIsLoading,
  activateBusinessDays,
  handleRemoveBusinessDays,
}: CreateDaysFormProps) {
  const [syncBusinessDays, setSyncBusinessDays] = useState<boolean>(false);
  const hasBusinessDays = locationData.days.length > 0;

  return (
    <section
      aria-labelledby="business-days-heading"
      className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-panel-divider px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <CalendarDays size={28} strokeWidth={1.75} aria-hidden="true" />
          <h2
            id="business-days-heading"
            className="text-lg font-semibold"
          >
            Business Days
          </h2>
        </div>

        {hasBusinessDays && (
          <Link
            href="location/days/edit"
            className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
            aria-label={canManage ? "Edit business days" : "View business days"}
            onClick={() => setIsLoading(true)}
          >
            {canManage ? (
              <Pencil size={20} aria-hidden="true" />
            ) : (
              <ArrowIcon direction="right" size={20} />
            )}
          </Link>
        )}
      </div>

      <div className="px-5 py-5 sm:px-6">
        {!hasBusinessDays ? (
          <div>
            <p className="text-sm leading-6 text-muted-foreground">
              Business days have not been activated for this location.{" "}
              {canManage &&
                "Activating business days will allow you to manage which days this location is open or closed."}
            </p>

            {canManage && (
              <>
                {hasMultipleLocations && (
                  <label
                    htmlFor="sync-business-days"
                    className="mt-4 flex cursor-pointer items-start gap-2"
                  >
                    <input
                      id="sync-business-days"
                      name="sync-business-days"
                      type="checkbox"
                      className="mt-1 accent-form-button"
                      checked={syncBusinessDays}
                      onChange={(event) =>
                        setSyncBusinessDays(event.target.checked)
                      }
                      disabled={isActivatingDays}
                    />

                    <span>
                      <span className="block font-semibold">
                        Add to all locations
                      </span>
                      <span className="text-sm text-muted-foreground">
                        Create these business days for the other locations and
                        keep them synchronized.
                      </span>
                    </span>
                  </label>
                )}

                <div className="mt-5 flex justify-end">
                  <button
                    className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-sm font-medium text-save-button-foreground opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
                    type="button"
                    disabled={isActivatingDays}
                    onClick={() => void activateBusinessDays(syncBusinessDays)}
                  >
                    {isActivatingDays
                      ? "Activating..."
                      : "Activate Business Days"}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div>
            <p className="mb-4 text-sm text-muted-foreground">
              {canManage
                ? "Manage days and their hours."
                : "View days and their hours."}
            </p>

            <div className="divide-y divide-panel-border">
              {locationData.days.map((day) => (
                <div
                  key={day.id}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <p className="font-medium">{day.dayOfWeek}</p>
                  <DayStatus isClosed={day.isClosed} />
                </div>
              ))}
            </div>

            {canManage && (
              <div className="mt-5 border-t border-panel-border pt-4">
                <button
                  className="rounded-lg border border-danger-zone-border bg-danger-zone-button px-4 py-2 text-sm font-medium text-danger-zone-title opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-40"
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleRemoveBusinessDays()}
                >
                  {isDeleting ? "Removing..." : "Remove Business Days"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
