import { Check, X } from "lucide-react";

export type IncludeType = "included" | "not-included" | "unchanged";

type CheckIncludeProps = {
  content: string;
  variant: IncludeType;
};

export default function CheckInclude({ content, variant }: CheckIncludeProps) {
  // Colors: the Check Include Set in app/globals.css (icon colors only)
  return (
    <div className="inline-flex gap-2">
      {/* status */}
      {variant === "included" ? (
        <Check className="text-check-icon w-4 h-4 shrink-0 mt-1" />
      ) : variant === "not-included" ? (
        <X className="text-check-not-included w-4 h-4 shrink-0 mt-1" />
      ) : (
        <Check className="text-check-unchanged w-4 h-4 shrink-0 mt-1" />
      )}

      <p>{content}</p>
    </div>
  );
}
