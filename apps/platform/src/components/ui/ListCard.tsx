import { listRowMotion } from "@/components/motion/listMotion";
import { Pencil } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import Skeleton from "./Skeleton";

export type ListCardRow = {
  id: string;
  title: string | null;
  subtitle: string | null;
  icon: ReactNode;
  // The edit page. Left out for members who can only view.
  href?: string;
};

type ListCardProps = {
  // The three column titles on desktop: title, subtitle, icon.
  columns: [string, string, string];
  rows: ListCardRow[];
  canManage: boolean;
  onOpen: () => void;
  isLoading: boolean;
  loadingLabel: string;
  errorMessage: string | null;
  emptyTitle: string;
  emptyMessage: string;
};

const cellClass = "px-3 py-2";

function TableHead({
  columns,
  canManage,
}: {
  columns: ListCardProps["columns"];
  canManage: boolean;
}) {
  return (
    <thead>
      <tr className="border-b border-panel-divider bg-muted text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {columns.map((column) => (
          <th
            key={column}
            scope="col"
            className={`${cellClass} font-semibold`}
          >
            {column}
          </th>
        ))}
        {canManage && <th scope="col" className="w-12 px-3 py-2" />}
      </tr>
    </thead>
  );
}

// The rows while they load, in the same shape as the real ones.
function ListCardSkeleton({
  columns,
  canManage,
  label,
}: {
  columns: ListCardProps["columns"];
  canManage: boolean;
  label: string;
}) {
  const widths = ["w-28", "w-32", "w-24"];

  return (
    <div role="status" aria-label={label}>
      {/* Mobile */}
      <ul className="divide-y divide-panel-border md:hidden">
        {widths.map((width) => (
          <li key={width} className="flex items-center gap-3 px-3 py-2">
            <Skeleton className="size-9 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2 py-1">
              <Skeleton className={`h-4 ${width}`} />
              <Skeleton className="h-3 w-40 max-w-full" />
            </div>
            {canManage && <Skeleton className="size-5 shrink-0" />}
          </li>
        ))}
      </ul>

      {/* Desktop */}
      <table
        aria-hidden="true"
        className="hidden w-full border-collapse text-left text-sm md:table"
      >
        <TableHead columns={columns} canManage={canManage} />
        <tbody className="divide-y divide-panel-border">
          {widths.map((width) => (
            <tr key={width}>
              <td className={cellClass}>
                <Skeleton className={`h-4 ${width}`} />
              </td>
              <td className={cellClass}>
                <Skeleton className="h-4 w-40" />
              </td>
              <td className={cellClass}>
                <Skeleton className="size-9 rounded-lg" />
              </td>
              {canManage && (
                <td className={cellClass}>
                  <Skeleton className="size-9 rounded-lg" />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <span className="sr-only">{label}</span>
    </div>
  );
}

/*
 *   The one list for contacts and socials. Rows on mobile, a table on desktop.
 *   The menu has its own (menu/MenuList.tsx), since its rows can be reordered.
 **/
export default function ListCard({
  columns,
  rows,
  canManage,
  onOpen,
  isLoading,
  loadingLabel,
  errorMessage,
  emptyTitle,
  emptyMessage,
}: ListCardProps) {
  const rowContent = (row: ListCardRow) => (
    <>
      <span className="shrink-0">{row.icon}</span>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{row.title}</p>
        <p className="truncate text-sm text-muted-foreground">{row.subtitle}</p>
      </div>
    </>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm">
      {isLoading ? (
        <ListCardSkeleton
          columns={columns}
          canManage={canManage}
          label={loadingLabel}
        />
      ) : errorMessage ? (
        <p
          role="alert"
          className="px-5 py-8 text-sm text-error-box-foreground sm:px-6"
        >
          {errorMessage}
        </p>
      ) : rows.length === 0 ? (
        <div className="px-5 py-8 sm:px-6">
          <p className="font-semibold">{emptyTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : (
        <>
          {/* Mobile */}
          <ul className="divide-y divide-panel-border md:hidden">
            {rows.map((row, index) => (
              <motion.li key={row.id} {...listRowMotion(index)}>
                {row.href ? (
                  <Link
                    href={row.href}
                    aria-label={`Edit ${row.title ?? "entry"}`}
                    className="flex min-w-0 items-center gap-3 px-3 py-2 transition-colors hover:bg-muted"
                    onClick={onOpen}
                  >
                    {rowContent(row)}
                    <Pencil
                      size={20}
                      aria-hidden="true"
                      className="shrink-0 text-muted-foreground"
                    />
                  </Link>
                ) : (
                  <div className="flex min-w-0 items-center gap-3 px-3 py-2">
                    {rowContent(row)}
                  </div>
                )}
              </motion.li>
            ))}
          </ul>

          {/* Desktop */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <TableHead columns={columns} canManage={canManage} />

              <tbody className="divide-y divide-panel-border">
                {rows.map((row, index) => (
                  <motion.tr key={row.id} {...listRowMotion(index)}>
                    <th scope="row" className={`${cellClass} font-medium`}>
                      {row.title}
                    </th>
                    <td className={cellClass}>{row.subtitle}</td>
                    <td className={cellClass}>{row.icon}</td>

                    {canManage && (
                      <td className={cellClass}>
                        {row.href && (
                          <Link
                            href={row.href}
                            aria-label={`Edit ${row.title ?? "entry"}`}
                            className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
                            onClick={onOpen}
                          >
                            <Pencil size={20} aria-hidden="true" />
                          </Link>
                        )}
                      </td>
                    )}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
