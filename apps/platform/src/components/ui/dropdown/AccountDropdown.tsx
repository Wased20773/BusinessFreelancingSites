import { BadgeCheckIcon, CreditCardIcon, LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { DashboardNavAccount } from "@/types/types";
import PlaceHolderAccountWhite from "@/components/icons/placeholder-account-white.svg";
import { signOut } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { Dispatch, SetStateAction } from "react";

type AccountDropdownProps = {
  currentAccount: DashboardNavAccount;
  theme: "dark" | "light";
  layout?: "default" | "compact-mobile";
  setIsOpen?: Dispatch<SetStateAction<boolean>>;
  onNavigate?: (href: string) => void;
};

export default function AccountDropdown({
  currentAccount,
  theme,
  layout = "default",
  setIsOpen,
  onNavigate,
}: AccountDropdownProps) {
  const pathname = usePathname();
  const router = useRouter();

  function handleAccountManagementSelect(path: string) {
    if (pathname === path) {
      return;
    }

    onNavigate?.(path);
    router.push(path);
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          // NOTE: data-tour is inside the navbars
          variant="ghost"
          className={[
            "min-w-0 flex items-center gap-2 px-0",
            layout === "compact-mobile"
              ? "w-full justify-center min-[400px]:justify-start"
              : "w-full justify-start",
            // No background on hover or while open. These replace the ghost
            // style's gray (hover:bg-muted, aria-expanded:bg-muted, and
            // dark:hover:bg-muted/50 in dark mode).
            "hover:bg-transparent",
            "aria-expanded:bg-transparent",
            "dark:hover:bg-transparent",
          ].join(" ")}
        >
          <Image
            className="shrink-0 border-[2px] border-gray-100 rounded-full overflow-hidden"
            src={currentAccount.image || PlaceHolderAccountWhite}
            alt="Account profile"
            width={40}
            height={40}
            loading="eager"
          />
          <div
            className={[
              "min-w-0 flex-1 text-left",
              layout === "compact-mobile"
                ? "hidden min-[400px]:block"
                : "block",
            ].join(" ")}
          >
            <p
              className={[
                "truncate",
                theme === "dark" ? "text-mobile-nav-link" : "text-foreground",
              ].join(" ")}
            >
              {currentAccount.name}
            </p>

            {currentAccount.accessLevel && (
              <p
                className={[
                  "text-xs capitalize truncate",
                  theme === "dark"
                    ? "text-mobile-nav-muted-foreground"
                    : "text-muted-foreground",
                ].join(" ")}
              >
                {currentAccount.accessLevel}
              </p>
            )}
          </div>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onSelect={() => {
              void handleAccountManagementSelect("/settings/account");
              if (setIsOpen) {
                setIsOpen(false);
              }
            }}
          >
            <BadgeCheckIcon />
            Account
          </DropdownMenuItem>

          <DropdownMenuItem
            onSelect={() => {
              void handleAccountManagementSelect("/settings/account/billing");
              if (setIsOpen) {
                setIsOpen(false);
              }
            }}
          >
            <CreditCardIcon />
            Billing
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem onSelect={() => signOut({ redirectTo: "/login" })}>
          <LogOutIcon />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
