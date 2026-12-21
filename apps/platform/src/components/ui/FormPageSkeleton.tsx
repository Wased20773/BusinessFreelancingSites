import Skeleton from "./Skeleton";

export type SkeletonField =
  | "input"
  | "textarea"
  | "checkbox"
  | "image"
  // A wide input with a short one beside it, like an item's name and price.
  | "input-pair"
  // An item's options: just the heading, since the list starts closed.
  | "options"
  // An item's add-ons: a heading, a checkbox, and the closed groups.
  | "add-ons"
  // Three dropdowns in a row: country, state, and city.
  | "selects"
  // A narrow input, like a ZIP code.
  | "short-input"
  // One day of the week: its name, a closed checkbox, and open/close times.
  | "day";

// Varied label widths so the placeholder looks like a real form.
const labelWidths = ["w-24", "w-32", "w-20", "w-28", "w-16"];

function Field({
  kind,
  index,
  lineClass,
}: {
  kind: SkeletonField;
  index: number;
  // The border color that fits the card behind it.
  lineClass: string;
}) {
  const labelWidth = labelWidths[index % labelWidths.length];

  switch (kind) {
    case "checkbox":
      return (
        <div className="flex items-center gap-2">
          <Skeleton className="size-5 rounded" />
          <Skeleton className={`h-4 ${labelWidth}`} />
        </div>
      );
    case "textarea":
      return (
        <div className="space-y-2">
          <Skeleton className={`h-4 ${labelWidth}`} />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      );
    case "image":
      return (
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="size-32 rounded-lg" />
        </div>
      );
    case "day":
      return (
        <div className={`overflow-hidden rounded-xl border ${lineClass}`}>
          <div className="flex items-center justify-between gap-3 bg-muted px-4 py-3">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="space-y-5 px-4 py-4">
            <div className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>
            <div className={`border-t pt-4 ${lineClass}`}>
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
        </div>
      );
    case "selects":
      return (
        <div className="flex flex-wrap gap-3">
          {["w-16", "w-12", "w-10"].map((width) => (
            <div key={width} className="w-[150px] space-y-2">
              <Skeleton className={`h-4 ${width}`} />
              <Skeleton className="h-[44px] w-full rounded-lg" />
            </div>
          ))}
        </div>
      );
    case "short-input":
      return (
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-[100px] rounded-lg" />
        </div>
      );
    case "input-pair":
      return (
        <div className="grid gap-5 sm:grid-cols-[1fr_100px]">
          {[labelWidth, "w-14"].map((width) => (
            <div key={width} className="space-y-2">
              <Skeleton className={`h-4 ${width}`} />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
      );
    case "options":
      return (
        <div className="flex items-center gap-2">
          <Skeleton className="size-5" />
          <Skeleton className="h-5 w-24" />
        </div>
      );
    case "add-ons":
      return (
        <div className="space-y-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="divide-y divide-item-add-on-border overflow-hidden rounded-lg border border-item-add-on-border bg-item-add-on-header">
            {["w-24", "w-32"].map((width) => (
              <div
                key={width}
                className="flex items-center justify-between gap-3 px-3 py-3"
              >
                <Skeleton className={`h-4 ${width}`} />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      );
    default:
      return (
        <div className="space-y-2">
          <Skeleton className={`h-4 ${labelWidth}`} />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      );
  }
}

/*
 *   Placeholder for an edit page while its record loads: the page heading,
 *   then one form card with the given fields and a button bar. Pass the same
 *   fields the real form has so it drops into place without the page jumping.
 **/
export default function FormPageSkeleton({
  label,
  fields,
  showDelete = true,
  maxWidthClass = "max-w-[1000px]",
  surface = "panel",
  showFooter = true,
}: {
  label: string;
  fields: SkeletonField[];
  showDelete?: boolean;
  // Match the real page's width (most are 1000px).
  maxWidthClass?: string;
  // The card's colors: "form" when the real page is a form card.
  surface?: "panel" | "form";
  // false: nothing to save, like a view-only page.
  showFooter?: boolean;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={label}
      className={`${maxWidthClass} mx-auto p-5 pt-0`}
    >
      {/* Same height as the page heading */}
      <div className="flex h-[70px] items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-8 w-44" />
      </div>

      <div
        className={`mt-[0.5rem] overflow-hidden rounded-2xl border shadow-sm ${
          surface === "form"
            ? "border-form-border bg-form-background"
            : "border-panel-border bg-panel"
        }`}
      >
        <div className="space-y-5 p-5 sm:p-6">
          <Skeleton className="h-5 w-36" />
          {fields.map((kind, index) => (
            <Field
              key={index}
              kind={kind}
              index={index}
              lineClass={
                surface === "form"
                  ? "border-form-border"
                  : "border-panel-border"
              }
            />
          ))}
        </div>

        {showFooter && (
          <div
            className={`flex items-center gap-3 border-t bg-muted px-5 py-4 sm:px-6 ${
              surface === "form" ? "border-form-border" : "border-panel-divider"
            } ${showDelete ? "justify-between" : "justify-end"}`}
          >
            {showDelete && <Skeleton className="h-9 w-32 rounded-lg" />}
            <Skeleton className="h-9 w-20 rounded-lg" />
          </div>
        )}
      </div>
    </section>
  );
}
