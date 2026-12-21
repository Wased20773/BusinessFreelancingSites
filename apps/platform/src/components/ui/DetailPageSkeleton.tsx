import Skeleton from "./Skeleton";

/*
 *   Placeholder for a page that shows one record's details: a heading, a short
 *   description, one card split into sections of label/value pairs, and
 *   optionally a red danger zone underneath (delete, leave, remove).
 *
 *   `sections` is how many label/value pairs each section of the card has,
 *   e.g. [4, 1, 2] for info (4), settings (1), and activity (2).
 **/
export default function DetailPageSkeleton({
  label,
  sections,
  hasBackLink = true,
  showDanger = false,
  showAvatar = false,
  showPreferences = false,
  maxWidthClass = "max-w-[1000px]",
}: {
  label: string;
  sections: number[];
  // true: the page has a back arrow heading (PageHeading); false: a plain title.
  hasBackLink?: boolean;
  showDanger?: boolean;
  // A profile picture, name, and email above the sections (the Account page).
  showAvatar?: boolean;
  // The Preferences card with three theme choices (the Account page).
  showPreferences?: boolean;
  maxWidthClass?: string;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={label}
      className={`${maxWidthClass} mx-auto p-5 ${hasBackLink ? "pt-0" : ""}`}
    >
      {hasBackLink ? (
        <div className="flex h-[70px] items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-8 w-48" />
        </div>
      ) : (
        <Skeleton className="h-9 w-40" />
      )}

      <Skeleton className="mt-3 h-4 w-80 max-w-full" />

      <div className="mt-5 divide-y divide-panel-border rounded-2xl border border-panel-border bg-panel shadow-sm">
        {showAvatar && (
          <div className="flex items-center gap-4 p-5 sm:p-6">
            <Skeleton className="size-16 shrink-0 rounded-full" />
            <div className="min-w-0 space-y-2">
              <Skeleton className="h-5 w-40 max-w-full" />
              <Skeleton className="h-4 w-52 max-w-full" />
            </div>
          </div>
        )}

        {sections.map((rows, sectionIndex) => (
          <div key={sectionIndex} className="space-y-4 p-5 sm:p-6">
            <Skeleton className="h-6 w-44" />
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {Array.from({ length: rows }, (_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className={`h-4 ${index % 2 ? "w-28" : "w-44"} max-w-full`} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showPreferences && (
        <div className="mt-5 space-y-4 rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-64 max-w-full" />
          <div className="flex flex-col gap-3 sm:flex-row">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-[74px] flex-1 rounded-xl" />
            ))}
          </div>
        </div>
      )}

      {showDanger && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-danger-zone-border bg-danger-zone p-5">
          <div className="space-y-2">
            <Skeleton className="h-6 w-36 bg-danger-zone-button" />
            <Skeleton className="h-4 w-64 max-w-full bg-danger-zone-button" />
          </div>
          <Skeleton className="h-9 w-28 rounded-lg bg-danger-zone-button" />
        </div>
      )}
    </section>
  );
}
