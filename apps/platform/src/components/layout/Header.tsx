import Image from "next/image";
import Link from "next/link";
import Logo from "../../../public/logo.svg";
import { homeLinks } from "@/data/homeLinks";
import NavDropdown from "./NavDropdown";
import MobileNav from "./MobileNav";
import ThemeMenu from "./ThemeMenu";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 mx-auto w-full max-w-[1200px] pt-3 pb-8 px-5">
      <nav
        aria-label="Main"
        className="relative w-full min-h-[45px] flex items-center justify-between gap-3 shadow-lg bg-nav-background/50 backdrop-blur rounded-full px-3 py-2"
      >
        {/* Logo */}
        <Link href="/" className="shrink-0">
          <Image src={Logo} alt="Business Platform home" width={50} />
        </Link>

        <div className="self-stretch flex items-center gap-5">
          {/* Navigation Links */}
          <ul className="hidden md:flex gap-3">
            {homeLinks.map((group) => (
              <li key={group.label}>
                <NavDropdown group={group} />
              </li>
            ))}
          </ul>

          {/* Theme choice (all sizes) */}
          <ThemeMenu />

          {/* Login Button */}
          <Link
            href="/login"
            className="transition ease-out self-stretch font-semibold text-login-button-foreground flex items-center bg-login-button opacity-75 group hover:opacity-100 hover:shadow rounded-full px-5"
          >
            <span className="transition ease-out inline-block group-hover:scale-[1.2]">
              Login
            </span>
          </Link>

          {/* Burger menu (below md) */}
          <MobileNav groups={homeLinks} />
        </div>
      </nav>
    </header>
  );
}
