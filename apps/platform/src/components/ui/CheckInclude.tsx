import { Check, X } from "lucide-react";

export type IncludeType = "included" | "not-included" | "unchanged";

type CheckIncludeProps = {
  content: string;
  variant: IncludeType;
};

export default function CheckInclude({ content, variant }: CheckIncludeProps) {
  // Colors: the Check Include Set in app/globals.css
  const variantStyle =
    variant === "included"
      ? "border-check-included-border bg-check-included"
      : variant === "not-included"
        ? "border-check-not-included-border bg-check-not-included"
        : variant === "unchanged" &&
          "border-check-unchanged-border bg-check-unchanged";

  return (
    <div className={`inline-flex gap-2`}>
      {/* status */}
      <div
        className={`w-fit h-fit border border-[0.15rem] rounded-full p-0.5 ${variantStyle}`}
      >
        {variant === "included" ? (
          <Check className="text-check-icon w-4 h-4" />
        ) : variant === "not-included" ? (
          <X className="text-check-icon w-4 h-4" />
        ) : (
          variant === "unchanged" && <div className="text-check-icon w-4 h-4"></div>
        )}
      </div>

      <p>{content}</p>
    </div>
  );
}
