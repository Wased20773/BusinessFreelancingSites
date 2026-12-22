import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

/*
 *   The frame for every public page: the homepage, For Developers,
 *   Documentation and (later) Guides and About Us.
 *
 *   The folder name in parentheses is a route group: it shares this layout
 *   without adding anything to the URL, so (marketing)/documentation is just
 *   /documentation. See docs/homepage-pages.md.
 **/
export default function MarketingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
