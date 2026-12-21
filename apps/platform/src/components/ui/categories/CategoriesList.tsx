import { getCategories } from "@/lib/api/categories";
import { moveOrder, type ReorderDirection } from "@/lib/api/reorder";
import type { CategoryJson } from "@/types/types";
import axios from "axios";
import { useParams } from "next/navigation";
import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import MenuList from "../menu/MenuList";

type CategoryListParams = {
  isLoading: boolean;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  categoryData: CategoryJson[];
  setCategoryData: (categories: CategoryJson[]) => void;
  errorMessage: string | null;
  type?: "category" | "subcategory";
  parentCategoryId?: string;
  canManage: boolean;
};

export default function CategoryList({
  isLoading,
  setIsLoading,
  categoryData,
  errorMessage,
  setCategoryData,
  type = "category",
  parentCategoryId,
  canManage,
}: CategoryListParams) {
  const params = useParams<{
    businessId: string;
    locationId: string;
  }>();

  const businessId = params.businessId;
  const locationId = params.locationId;

  const [processingCategoryId, setProcessingCategoryId] = useState<
    string | null
  >(null);

  const isSubcategory = type === "subcategory";

  async function refreshCategoryData() {
    const refreshedCategories = await getCategories(businessId, locationId);

    if (!isSubcategory) {
      setCategoryData(refreshedCategories);
      return;
    }

    const selectedCategory = refreshedCategories.find(
      (category) => category.id === parentCategoryId,
    );

    if (!selectedCategory) return;

    setCategoryData(selectedCategory.subcategories ?? []);
  }

  async function handleMoveCategory(
    categoryId: string,
    direction: ReorderDirection,
  ) {
    setProcessingCategoryId(categoryId);

    try {
      const moveToast = toast.promise(
        moveOrder({
          context: "category",
          direction,
          businessId,
          locationId,
          categoryId,
        }),
        {
          loading:
            direction === "up"
              ? `Moving ${isSubcategory ? "subcategory" : "category"} up`
              : `Moving ${isSubcategory ? "subcategory" : "category"} down`,
          success: isSubcategory
            ? "Subcategory order updated"
            : "Category order updated",
          error: (error) => {
            if (axios.isAxiosError(error)) {
              return {
                message: `Failed to move ${
                  isSubcategory ? "subcategory" : "category"
                }.`,
                description: `Status code: ${
                  error.response?.status ?? "No response"
                }`,
              };
            }

            return {
              message: "Unexpected error.",
              description: `Something went wrong while moving the ${
                isSubcategory ? "subcategory" : "category"
              }`,
            };
          },
        },
      );

      await moveToast.unwrap();
      await refreshCategoryData();
    } catch (error) {
      console.error(
        `Error moving ${isSubcategory ? "subcategory" : "category"}: `,
        error,
      );
    } finally {
      setProcessingCategoryId(null);
    }
  }

  function getCategoryHref(categoryId: string) {
    if (isSubcategory && parentCategoryId) {
      return `${parentCategoryId}/subcategories/${categoryId}`;
    }

    return `menu/${categoryId}`;
  }

  const plural = isSubcategory ? "subcategories" : "categories";

  return (
    <MenuList
      headingId={`${isSubcategory ? "subcategory" : "category"}-heading`}
      heading={isSubcategory ? "Subcategories" : "Categories"}
      nameLabel="Name"
      rows={categoryData.map((category) => ({
        id: category.id,
        name: category.name,
        order: category.order,
        href: getCategoryHref(category.id),
      }))}
      linkVerb={canManage ? "Edit" : "Enter"}
      linkIcon="open"
      onOpen={() => setIsLoading(true)}
      canManage={canManage}
      processingId={processingCategoryId}
      handleMove={handleMoveCategory}
      isLoading={isLoading}
      errorMessage={errorMessage}
      emptyMessage={
        <>
          <p className="text-base font-semibold text-foreground">
            You have no {plural}
          </p>
          <p className="mt-1">
            Create a {isSubcategory ? "subcategory" : "category"} to start
            organizing the items shown on your website.
          </p>
        </>
      }
    />
  );
}
