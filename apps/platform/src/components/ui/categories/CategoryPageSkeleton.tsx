import Divider from "@/components/layout/Divider";
import { MenuListSkeleton } from "../menu/MenuList";
import Skeleton from "../Skeleton";

const cardClass =
  "overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm";

function CardHeading({
  width,
  showEdit = false,
}: {
  width: string;
  showEdit?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-panel-divider px-5 py-4 sm:px-6">
      {/* Same height as the real heading's line of text */}
      <Skeleton className={`h-7 ${width}`} />
      {showEdit && <Skeleton className="size-[38px] rounded-lg" />}
    </div>
  );
}

/*
 *   Placeholder for a category or subcategory page while its data loads. It has
 *   the same layout as the real page (heading, actions, info, items, and
 *   subcategories) so the content drops into place without the page jumping.
 **/
export default function CategoryPageSkeleton({
  canManage,
  showSubcategories,
}: {
  canManage: boolean;
  showSubcategories: boolean;
}) {
  return (
    <section
      aria-busy="true"
      aria-label="Loading category"
      className="max-w-[1000px] mx-auto p-5 pt-0"
    >
      {/* Same height as the page heading */}
      <div className="flex h-[50px] items-center gap-3 md:h-[70px] md:pt-5">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-8 w-48" />
      </div>

      <div className="mt-6 space-y-5">
        {canManage && (
          <div className={`${cardClass} p-3`}>
            <Skeleton className="h-[30px] w-40" />
            {showSubcategories && (
              <>
                <Divider />
                <Skeleton className="h-[30px] w-48" />
              </>
            )}
          </div>
        )}

        <div className={cardClass}>
          <CardHeading width="w-52" showEdit={canManage} />
          <div className="grid gap-x-6 gap-y-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
            {["w-32", "w-10", "w-64", "w-12"].map((width, index) => (
              <div
                key={index}
                className={`space-y-2 ${index === 2 ? "sm:col-span-2" : ""}`}
              >
                <Skeleton className="h-3 w-20" />
                <Skeleton className={`h-4 max-w-full ${width}`} />
              </div>
            ))}
          </div>
        </div>

        <div className={cardClass}>
          <CardHeading width="w-16" />
          <MenuListSkeleton
            label="Loading items"
            nameLabel="Item"
            showPrice
            canManage={canManage}
          />
        </div>

        {showSubcategories && (
          <div className={cardClass}>
            <CardHeading width="w-36" />
            <MenuListSkeleton
              label="Loading subcategories"
              rows={2}
              canManage={canManage}
            />
          </div>
        )}
      </div>
    </section>
  );
}
