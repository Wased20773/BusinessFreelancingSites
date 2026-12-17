import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { Dispatch, SetStateAction } from "react";

type ActionItemProps = {
  href: string;
  // A lucide-react icon (e.g. Plus, KeyRound). It takes the text color, so it follows the theme.
  icon: LucideIcon;
  label: string;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
};

export default function ActionItem({
  href,
  icon: Icon,
  label,
  setIsLoading,
}: ActionItemProps) {
  return (
    <Link
      className="flex justify-between items-center"
      href={href}
      onClick={() => setIsLoading(true)}
    >
      <div className="flex flex-row items-center gap-3">
        <Icon size={30} strokeWidth={1.75} aria-hidden="true" />
        <p>{label}</p>
      </div>

      <ChevronRight size={20} aria-label="Go to" />
    </Link>
  );
}
