import { DoorClosed, Hourglass, Wallet, type LucideIcon } from "lucide-react";

// "The standard": the loop most businesses are stuck in.
export const standardSteps = [
  "You change a price, your hours, or a menu item",
  "You contact your developer and ask them to update the website",
  "You wait, because they're busy with other clients",
  "Your website shows the old info for days",
];

// The same moment with Business Platform.
export const newWaySteps = [
  "You change it yourself in your dashboard",
  "Your website shows the new info on its own instantly",
  "Your developer keeps building, without the interruption",
];

export type ProblemCost = {
  title: string;
  description: string;
  icon: LucideIcon;
};

// What being stuck in that loop costs.
export const problemCosts: ProblemCost[] = [
  {
    title: "Wrong info loses customers",
    description:
      "Old hours on your website mean someone shows up to a closed door, and may not come back.",
    icon: DoorClosed,
  },
  {
    title: "Every small edit costs money",
    description:
      "You pay for your developer's time just to change one line on your website.",
    icon: Wallet,
  },
  {
    title: "You're stuck waiting",
    description:
      "Your website is only as current as your developer's schedule.",
    icon: Hourglass,
  },
];
