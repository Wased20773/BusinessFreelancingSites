export type Worker = {
  role: string;
  fullName: string;
  // Hidden on the page while it's empty.
  email: string;
  // A path inside public, e.g. "/images/bryan.jpg".
  image?: string;
  story: { heading: string; description: string }[];
};

// Keyed by first name, and shown on the About Us page in this order.
export const workers: Record<string, Worker> = {
  bryan: {
    role: "Founder & Software Engineer",
    fullName: "Bryan Vazquez",
    email: "bvazquez1745@gmail.com",
    story: [
      {
        heading: "Who I Am",
        description:
          "I'm Bryan Vazquez, a software developer and 2026 Computer Science graduate from Portland State University. I'm super passionate about building practical technologies that make people's lives easier. In summer 2025, I freelanced for Tacos El Guero, a small food business, and built their entire website on my own.",
      },
      {
        heading: "Why I Built This",
        description:
          "While working with Tacos El Guero, I realized how important it is for small business owners to have control over their own online data without needing a developer whenever something changes. Small changes felt time-consuming, and if I couldn't fulfill them on time, they could lose customers because of outdated info on their site. I wanted to build an application where my clients could manage their own business info without having to call me every time. What started as a personal tool is now something I want other freelancers and business owners to use. The Business Platform web app makes that process simpler, more accessible, and affordable. It only takes seconds to change a product's price, add/edit contact info, and more. You set up your business once, then update it anytime, anywhere, on any device.",
      },
    ],
  },
  // Placeholder until Arsh approves and sends the details.
  // arsh: {
  //   role: "Startup Advisor",
  //   fullName: "Arsh Haque",
  //   email: "haq@pdx.edu",
  //   story: [
  //     {
  //       heading: "My Mentor",
  //       description:
  //         "Arsh Haque is part of Portland State University's Cube startup community. He provides guidance as I navigate entrepreneurship, connect with potential clients, and work toward turning Business Platform into a sustainable business that helps small business owners.",
  //     },
  //   ],
  // },
};
