import BuildIcon from "@/components/icons/build.svg";
import HoursAndLocationIcon from "@/components/icons/hours-and-location.svg";
import ContactIcon from "@/components/icons/contact.svg";
import MapIcon from "@/components/icons/map.svg";
import TeamIcon from "@/components/icons/team.svg";
import ApiKeyIcon from "@/components/icons/api-key.svg";

export const features = [
  {
    name: "Menu Builder",
    description:
      "Organize your menu into categories with items, prices, options, and add-ons. Reorder or hide anything in seconds.",
    icon: BuildIcon,
  },
  {
    name: "Hours & Location",
    description:
      "Keep your address and opening hours accurate so customers always know when and where to find you.",
    icon: HoursAndLocationIcon,
  },
  {
    name: "Contacts & Socials",
    description:
      "Add your phone numbers, emails, and social links, and update them anytime without touching your website.",
    icon: ContactIcon,
  },
  {
    name: "Multiple Locations",
    description:
      "Manage every location from one business, each with its own menu and hours. Sync changes across locations on paid plans.",
    icon: MapIcon,
  },
  {
    name: "Team Access",
    description:
      "Invite your team and choose what each person can do, from full editing to view-only access for your developer.",
    icon: TeamIcon,
  },
  {
    name: "API Keys",
    description:
      "Give your developer secure API keys, limited to your website's domain, to show your business data on your site.",
    icon: ApiKeyIcon,
  },
];
