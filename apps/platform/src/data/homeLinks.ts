export type NavLink = {
  name: string;
  href: string;
};

export type NavGroup = {
  label: "Product" | "Resources" | "Company";
  links: NavLink[];
};

export const homeLinks: NavGroup[] = [
  {
    label: "Product",
    links: [
      { name: "Features", href: "/#features" },
      { name: "For Developers", href: "/for-developers" },
      // { name: "View Demo", href: "/view-demo" },
      { name: "Pricing", href: "/#pricing" },
    ],
  },
  {
    label: "Resources",
    links: [
      { name: "Documentation", href: "/documentation" },
      { name: "Guides", href: "/guides" },
      { name: "Q&A", href: "/#faq" },
    ],
  },
  {
    label: "Company",
    links: [
      { name: "About Us", href: "/about-us" },
      { name: "Contact", href: "/#contact" },
    ],
  },
];
