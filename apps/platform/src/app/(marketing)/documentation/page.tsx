import type { Metadata } from "next";
import ApiReference from "@/components/ui/api-reference/ApiReference";

export const metadata: Metadata = {
  title: "Documentation | Business Platform",
  description:
    "Every endpoint your website can call, with sample responses to build and test against.",
};

// Public: no login needed. Same content as the workspace's API Reference,
// without the business-specific parts (see ApiReference.tsx).
export default function DocumentationPage() {
  return (
    <main>
      <ApiReference />
    </main>
  );
}
