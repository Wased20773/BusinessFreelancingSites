import { DoorClosed, Hourglass, Wallet, type LucideIcon } from "lucide-react";

// The loop most businesses are stuck in.
export const standardSteps = [
  "You ask your developer to change it",
  "You wait, because they're busy",
  "Your customers see the old info",
];

// The same change with Business Platform.
export const newWaySteps = [
  "You change it in your dashboard",
  "Your website shows it on its own",
  "Your developer keeps building",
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
    description: "Old hours send people to a closed door.",
    icon: DoorClosed,
  },
  {
    title: "Every small edit costs money",
    description: "You pay a developer to change one line.",
    icon: Wallet,
  },
  {
    title: "You're stuck waiting",
    description: "Your website depends on your developer's schedule.",
    icon: Hourglass,
  },
];
