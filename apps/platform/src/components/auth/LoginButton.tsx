import { signIn } from "@/auth";
import GoogleLogo from "@/components/icons/google-logo.svg";
import Image from "next/image";

export default function LoginButton() {
  return (
    <>
      <form
        action={async () => {
          "use server";
          await signIn("google", {
            redirectTo: "/onboarding",
          });
        }}
      >
        <button
          type="submit"
          className="
            relative
            h-12 w-full
            flex items-center justify-center
            border border-google-button-border shadow-md
            rounded
            px-2
            bg-google-button
            text-sm font-medium
            text-google-button-foreground
            transition-shadow hover:shadow-lg
          "
        >
          <Image
            src={GoogleLogo}
            alt=""
            aria-hidden="true"
            width={15}
            height={15}
            className="absolute left-3"
          />

          <span>Sign in with Google</span>
        </button>
      </form>
    </>
  );
}
