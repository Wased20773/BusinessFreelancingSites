import type { StaticImageData } from "next/image";
import type { LucideIcon } from "lucide-react";

/** A logo file or lucide icon in the text color, so it works in light and dark mode. */
export function GuideIcon({
  icon: Icon,
  className = "",
}: {
  icon: StaticImageData | LucideIcon;
  className?: string;
}) {
  if (!("src" in Icon))
    return <Icon className={className} aria-hidden="true" />;

  return (
    <span
      aria-hidden="true"
      className={`shrink-0 bg-current ${className}`}
      style={{ mask: `url("${Icon.src}") center / contain no-repeat` }}
    />
  );
}
