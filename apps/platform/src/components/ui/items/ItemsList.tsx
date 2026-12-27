import type { CategoryJson, ItemJson } from "@/types/types";
import { moveOrder, ReorderDirection } from "@/lib/api/reorder";
import { Dispatch, SetStateAction, useState } from "react";
import { toast } from "sonner";
import axios from "axios";
import { getCategories } from "@/lib/api/categories";
import MenuList from "../menu/MenuList";
import { useParams } from "next/navigation";

type ItemsListParams = {
  categoryId: string;
  categoryData: CategoryJson;
  setErrorMessage: Dispatch<SetStateAction<string | null>>;
  setCategoryData: Dispatch<SetStateAction<CategoryJson | null>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  canManage: boolean;
};

// What the list shows as the item's price: its own, or its options' range.
function getPriceText(item: Pick<ItemJson, "price" | "options">) {
  if (item.options.length === 0) return `$${Number(item.price).toFixed(2)}`;

  // Sold-out options only count when every option is sold out.
  const available = item.options.filter((option) => option.isAvailable);
  const optionPrices = (available.length > 0 ? available : item.options)
    .map((option) => Number(option.price))
    .filter((price) => Number.isFinite(price))
    .sort((a, b) => a - b);

  if (optionPrices.length === 0) return null;

  const lowestPrice = optionPrices[0];
  const highestPrice = optionPrices[optionPrices.length - 1];

  if (lowestPrice === highestPrice) return `$${lowestPrice.toFixed(2)}`;

  return `$${lowestPrice.toFixed(2)} – $${highestPrice.toFixed(2)}`;
}

export default function ItemsList({
  categoryData,
  categoryId,
  setErrorMessage,
  setCategoryData,
  setIsLoading,
  canManage,
}: ItemsListParams) {
  const params = useParams<{
    businessId: string;
    locationId: string;
  }>();

  const businessId = params.businessId;
  const locationId = params.locationId;

  const [processingItemId, setProcessingItemId] = useState<string | null>(null);

  async function refreshCategoryData() {
    const refreshedCategory = await getCategories(businessId, locationId);

    const selectedCategory =
      refreshedCategory.find((category) => category.id === categoryId) ??
      refreshedCategory
        .flatMap((category) => category.subcategories ?? [])
        .find((subcategory) => subcategory.id === categoryId);

    if (!selectedCategory) {
      setErrorMessage("This category could not be found.");
      return;
    }

    setCategoryData(selectedCategory);
  }

  // ----------------------------
  // MOVE ITEM
  // ----------------------------
  async function handleMoveItem(itemId: string, direction: ReorderDirection) {
    setProcessingItemId(itemId);

    try {
      const moveToast = toast.promise(
        moveOrder({
          context: "item",
          direction,
          businessId,
          locationId,
          categoryId,
          itemId,
        }),
        {
          loading: direction === "up" ? "Moving item up" : "Moving item down",
          success: "Item order updated",
          error: (error) => {
            if (axios.isAxiosError(error)) {
              return {
                message: "Failed to move item.",
                description: `Status code: ${
                  error.response?.status ?? "No response"
                }`,
              };
            }

            return {
              message: "Unexpected error.",
              description: "Something went wrong while moving the item",
            };
          },
        },
      );

      await moveToast.unwrap();
      await refreshCategoryData();
    } catch (error) {
      console.error("Error moving item: ", error);
    } finally {
      setProcessingItemId(null);
    }
  }

  return (
    <MenuList
      headingId="category-items-heading"
      heading="Items"
      nameLabel="Item"
      rows={(categoryData.items ?? []).map((item) => ({
        id: item.id,
        name: item.name,
        order: item.order,
        href: `${categoryId}/items/${item.id}`,
        price: getPriceText(item),
        tags: [
          ...(item.isVisible ? [] : ["Hidden"]),
          ...(item.isAvailable ? [] : ["Unavailable"]),
        ],
      }))}
      showPrice
      linkVerb={canManage ? "Edit" : "View"}
      linkIcon={canManage ? "edit" : "open"}
      onOpen={() => setIsLoading(true)}
      canManage={canManage}
      processingId={processingItemId}
      handleMove={handleMoveItem}
      emptyMessage={<p>This category has no items</p>}
    />
  );
}
