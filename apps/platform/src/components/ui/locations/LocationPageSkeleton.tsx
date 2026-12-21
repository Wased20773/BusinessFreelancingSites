import Skeleton from "../Skeleton";

const cardClass =
  "overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm";

/*
 *   Placeholder for the Location page while it loads: the page title,
 *   the location information card, and the business days card.
 **/
export default function LocationPageSkeleton({
  canManage,
}: {
  canManage: boolean;
}) {
  return (
    <section
      aria-busy="true"
      aria-label="Loading location"
      className="max-w-[1000px] mx-auto p-5"
    >
      <h1>Location</h1>

      <div className="mt-6 space-y-5">
        <div className={cardClass}>
          <div className="flex items-center justify-between border-b border-panel-divider px-5 py-4 sm:px-6">
            <Skeleton className="h-7 w-48" />
            {canManage && <Skeleton className="size-[38px] rounded-lg" />}
          </div>
          <div className="grid gap-x-6 gap-y-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
            {[
              "w-40",
              "w-24",
              "w-20",
              "w-16",
              "w-28",
              "w-10",
              "w-10",
              "w-10",
            ].map((width, index) => (
              <div
                key={index}
                className={`space-y-2 ${index === 0 ? "sm:col-span-2" : ""}`}
              >
                <Skeleton className="h-3 w-24" />
                <Skeleton className={`h-4 ${width}`} />
              </div>
            ))}
          </div>
        </div>

        <div className={cardClass}>
          <div className="flex items-center justify-between border-b border-panel-divider px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Skeleton className="size-7" />
              <Skeleton className="h-7 w-36" />
            </div>
            <Skeleton className="size-[38px] rounded-lg" />
          </div>
          <div className="px-5 py-5 sm:px-6">
            <Skeleton className="mb-4 h-4 w-52" />
            <ul className="divide-y divide-panel-border">
              {Array.from({ length: 7 }, (_, index) => (
                <li
                  key={index}
                  className="flex items-center justify-between py-2"
                >
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
