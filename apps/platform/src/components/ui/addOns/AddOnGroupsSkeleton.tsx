import Skeleton from "../Skeleton";

/*
 *   Placeholder for the Add-ons page's groups while they load: closed group
 *   cards, the same height as the real ones.
 **/
export default function AddOnGroupsSkeleton({
  canManage,
}: {
  canManage: boolean;
}) {
  return (
    <div role="status" aria-label="Loading add-ons" className="space-y-5">
      {["w-32", "w-24", "w-40"].map((width) => (
        <div
          key={width}
          className="flex items-center justify-between gap-3 rounded-2xl border border-panel-border bg-panel px-4 py-3 shadow-sm sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="size-[18px] shrink-0" />
            <div className="space-y-2">
              <Skeleton className={`h-5 ${width}`} />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>

          {canManage && (
            <div className="flex shrink-0 items-center gap-3">
              <Skeleton className="h-[60px] w-11 rounded-xl" />
              <Skeleton className="size-[34px] rounded-lg" />
            </div>
          )}
        </div>
      ))}
      <span className="sr-only">Loading add-ons</span>
    </div>
  );
}
