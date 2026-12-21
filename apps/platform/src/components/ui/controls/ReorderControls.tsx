import { ChevronDown, ChevronUp } from "lucide-react";
import { ReorderDirection } from "@/lib/api/reorder";

type ReorderControlsParams = {
  id: string;
  isProcessing: boolean;
  isFirst: boolean;
  isLast: boolean;
  handleMove(id: string, direction: ReorderDirection): Promise<void>;
};

export default function ReorderControls({
  id,
  isProcessing,
  isFirst,
  isLast,
  handleMove,
}: ReorderControlsParams) {
  return (
    <div className="w-fit flex flex-col gap-1">
      <button
        className="bg-reorder-up text-reorder-foreground px-3 py-1 rounded-t-xl cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
        type="button"
        disabled={isProcessing || isFirst}
        onClick={() => handleMove(id, "up")}
      >
        <ChevronUp size={20} aria-hidden="true" />
      </button>
      <button
        className="bg-reorder-down text-reorder-foreground px-3 py-1 rounded-b-xl cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
        type="button"
        disabled={isProcessing || isLast}
        onClick={() => handleMove(id, "down")}
      >
        <ChevronDown size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
