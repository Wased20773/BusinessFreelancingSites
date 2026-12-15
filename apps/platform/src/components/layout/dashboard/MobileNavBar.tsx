"use client";

import Image from "next/image";
import BurgerButton from "@/components/icons/burger-button.svg";
import ExitButtonWhite from "@/components/icons/exit-white.svg";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "@/components/layout/dashboard/MobileNavBar.css";
import Logo from "../../../../public/logo.svg";
import { DashboardNavProps } from "@/types/types";
import EnterDashboardDropdown from "@/components/ui/dropdown/EnterDashboardDropdown";
import BusinessesDropdown from "@/components/ui/dropdown/BusinessesDropdown";
import AccountDropdown from "@/components/ui/dropdown/AccountDropdown";
import ArrowIcon from "@/components/icons/arrow";

export default function MobileNavBar({
  isOpen,
  setIsOpen,
  currentBusiness,
  currentAccount,
  variant,
  navLinks,
  businesses,
  businessId,
  locations,
  onNavigate,
}: DashboardNavProps) {
  const pathname = usePathname();

  if (!setIsOpen) return <p>setIsOpen does not exist.</p>;

  return (
    <header className="md:hidden flex justify-between items-center gap-1 border-b border-nav-border bg-nav-background p-2 z-20">
      {/* Burger Button */}
      <button
        className="cursor-pointer w-[50px] h-[50px] flex justify-center items-center"
        type="button"
        aria-label="Open dashboard navigation"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <Image
          src={BurgerButton}
          alt="Open menu button"
          width={50}
          height={50}
          loading="eager"
        />
      </button>

      {variant === "workspace" && businesses && businessId && locations && (
        <>
          {/* Location Select */}
          <EnterDashboardDropdown
            businessId={businessId}
            locations={locations}
          />
        </>
      )}
      {variant === "dashboard" && (
        <>
          {/* Client Logo + Name */}
          <div className="flex flex-row items-center gap-3">
            <span className="font-script text-lg">
              {currentBusiness.name}
            </span>
            {currentBusiness.imageKey && (
              <Image
                src={currentBusiness.imageKey}
                alt=""
                aria-hidden="true"
                width={50}
                height={50}
                loading="eager"
              />
            )}
          </div>
        </>
      )}
      {variant === "settings" && (
        <>
          {/* BP Logo */}
          <div className="flex flex-row items-center gap-3">
            <span className="font-semibold">
              Business Platform
            </span>
            <Image
              src={Logo}
              alt=""
              aria-hidden="true"
              width={50}
              height={50}
              loading="eager"
            />
          </div>
        </>
      )}

      {/* Slide Into View After Clicking Burger Button */}
      <div
        className={["mobile-nav-group", isOpen && "open-nav"]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-3 gap-3">
          {variant === "workspace" && businesses && (
            <div className="flex-1">
              {/* Business Select */}
              <BusinessesDropdown
                businesses={businesses}
                onNavigate={onNavigate}
              />
            </div>
          )}
          {variant === "dashboard" && (
            <div className="flex flex-row items-center gap-3">
              {currentBusiness.imageKey && (
                <Image
                  src={currentBusiness.imageKey}
                  alt=""
                  aria-hidden="true"
                  width={50}
                  height={50}
                  loading="eager"
                />
              )}

              <span className="font-script text-lg text-mobile-nav-title">
                {currentBusiness.name}
              </span>
            </div>
          )}
          {variant === "settings" && (
            <div className="flex flex-row items-center gap-3">
              <Image
                src={Logo}
                alt=""
                aria-hidden="true"
                width={50}
                height={50}
                loading="eager"
              />
              <span className="font-semibold text-mobile-nav-title">
                Business Platform
              </span>
            </div>
          )}

          <button
            className="cursor-pointer"
            type="button"
            aria-label="Close dashboard navigation"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(false)}
          >
            <Image
              src={ExitButtonWhite}
              alt="Exit menu button"
              width={50}
              height={50}
              loading="eager"
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="min-h-0 overflow-y-auto border-b border-mobile-nav-border">
          <ul>
            {navLinks.map((link) => {
              const isSelected = pathname === link.href;

              return (
                <li
                  key={link.href}
                  data-tour={`${link.name.toLowerCase().replaceAll(" ", "-")}-nav`}
                  className="border-t border-mobile-nav-divider"
                >
                  <Link
                    href={link.href}
                    aria-current={isSelected ? "page" : undefined}
                    onClick={() => {
                      setIsOpen(false);
                      if (!isSelected) {
                        onNavigate?.(link.href);
                      }
                    }}
                    className={["mobile-nav-link", isSelected && "selected"]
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
        {variant === "workspace" && (
          <div className="p-3">
            <div
              data-tour="account-dropdown"
              className="min-w-0 w-fit flex items-center py-2"
            >
              <AccountDropdown
                theme="dark"
                currentAccount={currentAccount}
                setIsOpen={setIsOpen}
                onNavigate={onNavigate}
              />
            </div>
          </div>
        )}
        {variant === "settings" && (
          <div className="p-3">
            {/* No selected business: back to the business list instead. */}
            <Link
              href={businessId ? `/businesses/${businessId}` : "/businesses"}
              className="flex items-center justify-center gap-2 px-2 py-2"
              onClick={() => {
                setIsOpen(false);
                onNavigate?.(
                  businessId ? `/businesses/${businessId}` : "/businesses",
                );
              }}
            >
              <ArrowIcon direction="left" size={20} theme="dark" />
              <span className="text-mobile-nav-link">
                {businessId ? "Go Back to Workspace" : "Go Back to Businesses"}
              </span>
            </Link>
          </div>
        )}
        {variant === "dashboard" && (
          <div data-tour="return-to-workspace" className="p-3">
            <Link
              href={`/businesses/${businessId}`}
              className="flex items-center justify-center gap-2 px-2 py-2"
              onClick={() => {
                setIsOpen(false);
                onNavigate?.(`/businesses/${businessId}`);
              }}
            >
              <ArrowIcon direction="left" size={20} theme="dark" />
              <span className="text-mobile-nav-link">Go Back to Workspace</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
