"use client";

import Image from "next/image";
import Link from "next/link";
import "./SideBar.css";
import Logo from "../../../../public/logo.svg";
import { usePathname } from "next/navigation";
import { DashboardNavProps } from "@/types/types";
import BusinessesDropdown from "@/components/ui/dropdown/BusinessesDropdown";
import AccountDropdown from "@/components/ui/dropdown/AccountDropdown";
import ArrowIcon from "@/components/icons/arrow";

export default function SideBar({
  currentBusiness,
  currentAccount,
  variant,
  navLinks,
  businesses,
  businessId,
  onNavigate,
}: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen supports-[height:100dvh]:h-dvh w-[250px] grid-rows-[auto_minmax(0,1fr)_auto] md:grid bg-nav-background border-r-[0.1rem] border-nav-border">
      {variant === "workspace" && businesses && (
        <>
          {/* Business Select */}
          <BusinessesDropdown businesses={businesses} onNavigate={onNavigate} />
        </>
      )}
      {variant === "dashboard" && (
        <>
          {/* Client Logo + Name */}
          <div className=" border-nav-border p-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1">
            {currentBusiness.imageKey && (
              <Image
                src={currentBusiness.imageKey}
                alt=""
                aria-hidden="true"
                width={35}
                height={35}
                loading="eager"
              />
            )}

            <span className="min-w-0 font-script text-lg text-gray-900 px-2 truncate">
              {currentBusiness.name}
            </span>
          </div>
        </>
      )}
      {variant === "settings" && (
        <>
          {/* BP Logo + Name */}
          <div className=" border-nav-border p-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1">
            <Image
              src={Logo}
              alt=""
              aria-hidden="true"
              width={35}
              height={35}
              loading="eager"
            />
            <span className="min-w-0 text-gray-900 font-semibold px-2 truncate">
              Business Platform
            </span>
          </div>
        </>
      )}

      {/* Navigation Links */}
      <nav
        className="border-t-[0.1rem] border-b-[0.1rem] border-nav-border overflow-y-auto min-h-0 p-2"
        aria-label="Dashboard Navigation"
      >
        <ul className="flex flex-col gap-1">
          {navLinks.map((link) => {
            const isSelected = pathname === link.href;

            return (
              <li
                key={link.href}
                data-tour={`${link.name.toLowerCase().replaceAll(" ", "-")}-nav`}
              >
                <Link
                  href={link.href}
                  aria-current={isSelected ? "page" : undefined}
                  onClick={() => {
                    if (!isSelected) {
                      onNavigate?.(link.href);
                    }
                  }}
                  className={["sidebar-nav-links", isSelected && "selected"]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Extras */}
      <div className="min-w-0 w-fit flex flex-col gap-3 p-2">
        {variant === "workspace" && (
          <div data-tour="account-dropdown">
            <AccountDropdown
              theme={"light"}
              currentAccount={currentAccount}
              onNavigate={onNavigate}
            />
          </div>
        )}
        {variant === "settings" && (
          // No selected business: back to the business list instead.
          <Link
            href={businessId ? `/businesses/${businessId}` : "/businesses"}
            className="flex items-center gap-2 px-2"
            onClick={() =>
              onNavigate?.(
                businessId ? `/businesses/${businessId}` : "/businesses",
              )
            }
          >
            <ArrowIcon direction="left" size={20} />
            <span>
              {businessId ? "Go Back to Workspace" : "Go Back to Businesses"}
            </span>
          </Link>
        )}
        {variant === "dashboard" && (
          <div data-tour="return-to-workspace">
            <Link
              href={`/businesses/${businessId}`}
              className="flex items-center gap-2 px-2"
              onClick={() => onNavigate?.(`/businesses/${businessId}`)}
            >
              <ArrowIcon direction="left" size={20} />
              <span>Go Back to Workspace</span>
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
