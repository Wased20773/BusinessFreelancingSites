import type { LocationJson } from "@/types/types";
import { Pencil } from "lucide-react";
import Link from "next/link";
import type { Dispatch, SetStateAction } from "react";

type LocationInfoParams = {
  locationData: LocationJson;
  canManage: boolean;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
};

export default function LocationInfo({
  locationData,
  canManage,
  setIsLoading,
}: LocationInfoParams) {
  return (
    <section
      aria-labelledby="location-info-heading"
      className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-panel-divider px-5 py-4 sm:px-6">
        <h2
          id="location-info-heading"
          className="text-lg font-semibold"
        >
          Location Information
        </h2>

        {canManage && (
          <Link
            href="location/edit"
            aria-label="Edit location information"
            className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
            onClick={() => setIsLoading(true)}
          >
            <Pencil size={20} aria-hidden="true" />
          </Link>
        )}
      </div>

      <dl className="grid gap-x-6 gap-y-4 px-5 py-5 text-sm sm:grid-cols-2 sm:px-6">
        <div className="sm:col-span-2">
          <dt className="font-medium text-muted-foreground">Address</dt>
          <dd className="mt-1 break-words font-medium">
            {locationData.address}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">City</dt>
          <dd className="mt-1">
            {locationData.city || "Not stated"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">State</dt>
          <dd className="mt-1">
            {locationData.state || "Not stated"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">ZIP / Postal Code</dt>
          <dd className="mt-1">
            {locationData.zip || "Not stated"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Country</dt>
          <dd className="mt-1">
            {locationData.country || "Not stated"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Parking Available</dt>
          <dd className="mt-1">
            {locationData.parking ? "Yes" : "No"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Active</dt>
          <dd className="mt-1">
            {locationData.isActive ? "Yes" : "No"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Business Hours Enabled</dt>
          <dd className="mt-1">
            {locationData.enableHours ? "Yes" : "No"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
