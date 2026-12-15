import Image from "next/image";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import Logo from "../../../public/logo.svg";
import { homeLinks } from "@/data/homeLinks";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-footer-border bg-footer-background">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-12 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        {/* Brand */}
        <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-left">
          <Link href="/" className="flex items-center gap-2">
            <Image src={Logo} alt="" width={40} height={40} />
            <span className="font-semibold text-foreground">
              Business Platform
            </span>
          </Link>

          <p className="max-w-[35ch] text-sm text-muted-foreground">
            Update your menu, hours, and contact info yourself, and your website
            stays up to date on its own.
          </p>

          <Link
            href="/login"
            className="mt-1 w-fit rounded-lg bg-login-button px-5 py-2 font-semibold text-login-button-foreground opacity-75 transition-opacity hover:opacity-100"
          >
            Get Started
          </Link>
        </div>

        {/* Link columns */}
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-3"
        >
          {homeLinks.map((group) => (
            <div key={group.label}>
              <h2 className="mb-3 !text-sm font-semibold uppercase tracking-wide text-foreground">
                {group.label}
              </h2>
              <ul className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-cyan-700 hover:underline"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-footer-divider">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-5 py-5 text-sm text-muted-foreground sm:flex-row">
          <p>© {year} Business Platform. All rights reserved.</p>

          <a
            href="#top"
            className="inline-flex items-center gap-1 font-medium hover:text-cyan-700"
          >
            Back to top
            <ArrowUp aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
