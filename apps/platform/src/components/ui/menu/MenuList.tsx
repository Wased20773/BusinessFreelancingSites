import Skeleton from "@/components/ui/Skeleton";
import ReorderControls from "@/components/ui/controls/ReorderControls";
import { listRowMotion } from "@/components/motion/listMotion";
import type { ReorderDirection } from "@/lib/api/reorder";
import { ChevronRight, Pencil } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

export type MenuListRow = {
  id: string;
  name: string;
  order: number;
  href: string;
  // Items only. null: the item has no price to show yet.
  price?: string | null;
  // Shown next to the name, e.g. "Hidden".
  tags?: string[];
};

type MenuListProps = {
  headingId: string;
  heading: string;
  // The first column's title, e.g. "Name" or "Item".
  nameLabel: string;
  rows: MenuListRow[];
  showPrice?: boolean;
  // What a row's link does, for screen readers, e.g. "Edit" or "View".
  linkVerb: string;
  // "edit": a pencil (opens the form). "open": an arrow (opens a page).
  linkIcon: "edit" | "open";
  onOpen: () => void;
  canManage: boolean;
  processingId: string | null;
  handleMove(id: string, direction: ReorderDirection): Promise<void>;
  emptyMessage: ReactNode;
  isLoading?: boolean;
  errorMessage?: string | null;
};

const cellClass = "px-3 py-2";

function RowTags({ tags = [] }: { tags?: string[] }) {
  return tags.map((tag) => (
    <span
      key={tag}
      className="shrink-0 rounded-full bg-status-inactive px-2 py-0.5 text-xs font-medium text-status-inactive-foreground"
    >
      {tag}
    </span>
  ));
}

function TableHead({
  nameLabel,
  showPrice,
  canManage,
}: {
  nameLabel: string;
  showPrice: boolean;
  canManage: boolean;
}) {
  const headClass = `${cellClass} font-semibold`;

  return (
    <thead>
      <tr className="border-b border-panel-divider bg-muted text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <th scope="col" className={headClass}>
          {nameLabel}
        </th>
        {showPrice && (
          <th scope="col" className={headClass}>
            Price
          </th>
        )}
        <th scope="col" className={headClass}>
          Order
        </th>
        {canManage && (
          <th scope="col" className={headClass}>
            Reorder
          </th>
        )}
        <th scope="col" className="w-12 px-3 py-2" />
      </tr>
    </thead>
  );
}

/*
 *   The rows while they load. Same columns and row height as the real list,
 *   so nothing jumps when the data arrives.
 **/
export function MenuListSkeleton({
  label,
  nameLabel = "Name",
  rows = 4,
  showPrice = false,
  canManage,
}: {
  label: string;
  nameLabel?: string;
  rows?: number;
  showPrice?: boolean;
  canManage: boolean;
}) {
  // Varied widths so the rows look like real names, not a grid of bars.
  const widths = ["w-40", "w-28", "w-48", "w-32"];
  const indexes = Array.from({ length: rows }, (_, index) => index);
  // Same size as ReorderControls.
  const reorder = <Skeleton className="h-[60px] w-11 shrink-0 rounded-xl" />;

  return (
    <div role="status" aria-label={label}>
      {/* Mobile */}
      <ul className="divide-y divide-panel-border md:hidden">
        {indexes.map((index) => (
          <li key={index} className="flex items-center gap-3 px-3 py-2">
            {canManage && reorder}
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton
                className={`h-4 max-w-full ${widths[index % widths.length]}`}
              />
              {showPrice && <Skeleton className="h-4 w-14" />}
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="size-5 shrink-0" />
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <table
        aria-hidden="true"
        className="hidden w-full border-collapse text-left text-sm md:table"
      >
        <TableHead
          nameLabel={nameLabel}
          showPrice={showPrice}
          canManage={canManage}
        />
        <tbody className="divide-y divide-panel-border">
          {indexes.map((index) => (
            <tr key={index}>
              <td className={cellClass}>
                <Skeleton className={`h-4 ${widths[index % widths.length]}`} />
              </td>
              {showPrice && (
                <td className={cellClass}>
                  <Skeleton className="h-4 w-14" />
                </td>
              )}
              <td className={cellClass}>
                <Skeleton className="h-4 w-6" />
              </td>
              {canManage && <td className={cellClass}>{reorder}</td>}
              <td className={cellClass}>
                <Skeleton className="size-9 rounded-lg" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <span className="sr-only">{label}</span>
    </div>
  );
}

/*
 *   The one list for the menu: categories, subcategories, and items. Rows on
 *   mobile, a table on desktop, both with the reorder buttons.
 **/
export default function MenuList({
  headingId,
  heading,
  nameLabel,
  rows,
  showPrice = false,
  linkVerb,
  linkIcon,
  onOpen,
  canManage,
  processingId,
  handleMove,
  emptyMessage,
  isLoading = false,
  errorMessage = null,
}: MenuListProps) {
  const icon =
    linkIcon === "edit" ? (
      <Pencil size={20} aria-hidden="true" />
    ) : (
      <ChevronRight size={20} aria-hidden="true" />
    );

  const reorderControls = (row: MenuListRow, index: number) => (
    <ReorderControls
      id={row.id}
      isProcessing={processingId === row.id}
      isFirst={index === 0}
      isLast={index === rows.length - 1}
      handleMove={handleMove}
    />
  );

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm"
    >
      <div className="border-b border-panel-divider px-5 py-4 sm:px-6">
        <h2 id={headingId} className="text-lg font-semibold">
          {heading}
        </h2>
      </div>

      {isLoading ? (
        <MenuListSkeleton
          label={`Loading ${heading.toLowerCase()}`}
          nameLabel={nameLabel}
          showPrice={showPrice}
          canManage={canManage}
        />
      ) : errorMessage ? (
        <p
          role="alert"
          className="px-5 py-8 text-sm text-error-box-foreground sm:px-6"
        >
          {errorMessage}
        </p>
      ) : rows.length === 0 ? (
        <div className="p-5 text-sm text-muted-foreground sm:px-6">
          {emptyMessage}
        </div>
      ) : (
        <>
          {/* Mobile */}
          <ul className="divide-y divide-panel-border md:hidden">
            {rows.map((row, index) => (
              <motion.li key={row.id} {...listRowMotion(index)}>
                <div className="flex min-w-0 items-center gap-3 px-3 py-2">
                  {canManage && reorderControls(row, index)}

                  <Link
                    href={row.href}
                    className="flex min-w-0 flex-1 items-center gap-2"
                    aria-label={`${linkVerb} ${row.name}`}
                    onClick={onOpen}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        <span className="truncate">{row.name}</span>
                        <RowTags tags={row.tags} />
                      </p>
                      {showPrice && (
                        <p className="truncate text-sm">{row.price}</p>
                      )}
                      <p className="truncate text-xs text-muted-foreground">
                        Order: {row.order}
                      </p>
                    </div>

                    <span className="shrink-0 text-muted-foreground">
                      {icon}
                    </span>
                  </Link>
                </div>
              </motion.li>
            ))}
          </ul>

          {/* Desktop */}
          <div className="hidden overflow-x-auto md:block">
            <table
              className="w-full border-collapse text-left text-sm"
              aria-labelledby={headingId}
            >
              <TableHead
                nameLabel={nameLabel}
                showPrice={showPrice}
                canManage={canManage}
              />

              <tbody className="divide-y divide-panel-border">
                {rows.map((row, index) => (
                  <motion.tr key={row.id} {...listRowMotion(index)}>
                    <th scope="row" className={`${cellClass} font-medium`}>
                      <span className="flex flex-wrap items-center gap-2">
                        {row.name}
                        <RowTags tags={row.tags} />
                      </span>
                    </th>

                    {showPrice && <td className={cellClass}>{row.price}</td>}

                    <td className={`${cellClass} text-muted-foreground`}>
                      {row.order}
                    </td>

                    {canManage && (
                      <td className={cellClass}>
                        {reorderControls(row, index)}
                      </td>
                    )}

                    <td className={cellClass}>
                      <Link
                        href={row.href}
                        aria-label={`${linkVerb} ${row.name}`}
                        className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
                        onClick={onOpen}
                      >
                        {icon}
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
