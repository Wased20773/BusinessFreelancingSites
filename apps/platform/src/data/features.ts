import {
  Clock,
  Contact,
  KeyRound,
  MapPinned,
  SquareMenu,
  Users,
  type LucideIcon,
} from "lucide-react";

export type Feature = {
  name: string;
  description: string;
  icon: LucideIcon;
};

export const features: Feature[] = [
  {
    name: "Menu Builder",
    description:
      "Organize your menu into categories with items, prices, options, and add-ons. Reorder or hide anything in seconds.",
    icon: SquareMenu,
  },
  {
    name: "Hours & Location",
    description:
      "Keep your address and opening hours accurate so customers always know when and where to find you.",
    icon: Clock,
  },
  {
    name: "Contacts & Socials",
    description:
      "Add your phone numbers, emails, and social links, and update them anytime without touching your website.",
    icon: Contact,
  },
  {
    name: "Multiple Locations",
    description:
      "Manage every location from one business, each with its own menu and hours. Sync changes across locations on paid plans.",
    icon: MapPinned,
  },
  {
    name: "Team Access",
    description:
      "Invite your team and choose what each person can do, from full editing to view-only access for your developer.",
    icon: Users,
  },
  {
    name: "API Keys",
    description:
      "Give your developer secure API keys, limited to your website's domain, to show your business data on your site.",
    icon: KeyRound,
  },
];
