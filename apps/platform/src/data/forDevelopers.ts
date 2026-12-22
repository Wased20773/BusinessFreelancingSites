import { Braces, FileJson, Gauge, KeyRound, type LucideIcon } from "lucide-react";
import type { HowItWorksStep } from "@/data/howItWorks";

/*
 *   Content for the For Developers page. See docs/homepage-pages.md.
 **/

// "How it works" in three steps (shown with the homepage's HowItWorks cards).
export const developerSteps: HowItWorksStep[] = [
  {
    heading: "Join the business",
    description:
      "The business adds you as a member with the Developer role, so you can see its locations and API tools.",
  },
  {
    heading: "Create an API key",
    description:
      "Generate a key in the workspace. Add your site's origin if you call the API from the browser.",
  },
  {
    heading: "Fetch from your site",
    description:
      "Request the menu, hours, contacts and socials as JSON. When the business edits them, your site shows the change.",
  },
];

export type DeveloperFeature = {
  title: string;
  description: string;
  icon: LucideIcon;
  // Optional link for more detail.
  link?: { label: string; href: string };
};

export const developerFeatures: DeveloperFeature[] = [
  {
    title: "Read-only JSON API",
    description:
      "Every endpoint returns plain JSON and never changes the business's data, so your site can't break anything.",
    icon: Braces,
    link: { label: "See the endpoints", href: "/documentation" },
  },
  {
    title: "API keys",
    description:
      "Each business creates its own keys. Limit browser calls to your site's origins; server-side calls work anywhere.",
    icon: KeyRound,
  },
  {
    title: "Sample data",
    description:
      "Every endpoint has a sample response you can download, so you can build and test a template before the real data exists.",
    icon: FileJson,
    link: { label: "Browse sample responses", href: "/documentation" },
  },
  {
    title: "Rate limits by plan",
    description:
      "Requests are rate limited per business, shared by all of its keys. Higher plans allow more requests.",
    icon: Gauge,
    link: { label: "Compare plans", href: "/#pricing" },
  },
];
