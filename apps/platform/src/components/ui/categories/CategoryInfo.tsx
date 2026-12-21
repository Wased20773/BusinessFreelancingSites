import type { CategoryJson } from "@/types/types";
import { Pencil } from "lucide-react";
import Link from "next/link";

type CategoryInfoParams = {
  categoryId: string;
  categoryData: CategoryJson;
  canManage: boolean;
};

export default function CategoryInfo({
  categoryId,
  categoryData,
  canManage,
}: CategoryInfoParams) {
  return (
    <section
      aria-labelledby="category-info-heading"
      className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-panel-divider px-5 py-4 sm:px-6">
        <h2
          id="category-info-heading"
          className="text-lg font-semibold"
        >
          Category Information
        </h2>

        {canManage && (
          <Link
            href={`${categoryId}/edit`}
            aria-label="Edit category information"
            className="shrink-0 rounded-lg border border-panel-border p-2 transition-colors hover:bg-muted"
          >
            <Pencil size={20} aria-hidden="true" />
          </Link>
        )}
      </div>

      <dl className="grid gap-x-6 gap-y-4 px-5 py-5 text-sm sm:grid-cols-2 sm:px-6">
        <div>
          <dt className="font-medium text-muted-foreground">Name</dt>
          <dd className="mt-1 break-words">
            {categoryData.name}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Order</dt>
          <dd className="mt-1">{categoryData.order}</dd>
        </div>

        <div className="sm:col-span-2">
          <dt className="font-medium text-muted-foreground">Description</dt>
          <dd className="mt-1 whitespace-pre-wrap">
            {categoryData.description || "No description"}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-muted-foreground">Visible</dt>
          <dd className="mt-1">
            {categoryData.isVisible ? "Yes" : "No"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
