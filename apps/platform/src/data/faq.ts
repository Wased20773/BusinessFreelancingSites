// Questions and answers for the homepage's FAQ section (FaqSection).
// Keep answers true to what the platform does today; avoid promising
// features that are still on the roadmap.

export type FaqEntry = {
  question: string;
  answer: string;
};

export const faq: FaqEntry[] = [
  {
    question: "Do I need a developer?",
    answer:
      "For the website itself, yes. A developer builds your site and connects it to your business with an API key. After that, you and your team update your menu, hours, and contact info yourselves, without asking them for every change.",
  },
  {
    question: "Can my website keep its own design and domain?",
    answer:
      "Yes. Business Platform only holds your business info. Your website is built by your developer with your own design, branding, and domain, and it reads your info from the platform.",
  },
  {
    question: "I already have a website. Can I use it?",
    answer:
      "Yes, as long as your developer updates it to load your info from Business Platform instead of having it written into the site.",
  },
  {
    question: "What can I update myself?",
    answer:
      "Your menu (categories, items, prices, options, and add-ons), opening hours, address, contacts, and social links. You can add a photo to each menu item, reorder items, or hide them whenever you like.",
  },
  {
    question: "How fast do my changes show up on my website?",
    answer:
      "Your website reads your info from Business Platform, so a change shows up the next time the page loads its data. There's nothing to publish and no one to wait for.",
  },
  {
    question: "Can my team help manage the business?",
    answer:
      "Yes. Invite members and give each one a role (owner, admin, staff, or developer) that decides what they can do. How many members you can invite depends on your plan.",
  },
  {
    question: "What if I have more than one location?",
    answer:
      "Each location has its own menu and hours, all managed from one business. Every business includes one location, and extra locations are a one-time purchase. Paid plans can sync changes across locations.",
  },
  {
    question: "What does syncing locations do?",
    answer:
      "Sync keeps the same info on all your locations. Turn it on for something like a menu category, an item, an add-on, your hours, or a contact, and it's added to your other locations too. After that, editing it at one location updates it everywhere. Anything you don't sync stays unique to its location, so each one can still have its own specials or hours. Sync is available on paid plans.",
  },
  {
    question: "Is a plan for my account or for my business?",
    answer:
      "For your business. Each business has its own plan, and everyone on that business's team gets its limits, no matter who pays for it. If you're part of more than one business, each one has its own plan, so one can be on Free while another is on a paid plan. Extra locations also belong to the business they were bought for.",
  },
  {
    question: "Is there a free plan? What happens if I cancel?",
    answer:
      "Yes. If you cancel a paid plan, it stays active until the end of the billing period, then your business moves to Free. Your data is never deleted because of billing.",
  },
  {
    question:
      "If my plan ends, what happens to my extra members, API keys, and locations?",
    answer:
      "Everything stays. Members, API keys, and allowed origins above the Free plan's limits keep working, but you can't add new ones until you're back under the limit or subscribe again. Your locations are yours to keep and stay fully editable on any plan. Two things do change on Free: your website's API traffic limit drops to Free's, and sync across locations pauses, so each change only applies to the location you're editing. Subscribe again at any time and your plan's limits and sync come back right away.",
  },
];
