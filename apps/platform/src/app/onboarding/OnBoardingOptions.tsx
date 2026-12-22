"use client";

import { SubmitEvent, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import { ArrowRight, Code, Store, Users } from "lucide-react";
import Link from "next/link";
import ArrowIcon from "@/components/icons/arrow";

type OnboardingType = "staff" | "business" | "developer" | null;

type CreateBusinessResponse = {
  message: string;

  business: {
    id: string;
    name: string;
    slug: string;
    domain: string | null;
  };

  location: {
    id: string;
    address: string;
  };
};

type OnboardingResponse = {
  message: string;

  user: {
    onboardingIntent: Exclude<OnboardingType, null>;
    onboardingCompleted: boolean;
  };
};

const ROLE_ICONS = {
  staff: {
    Icon: Users,
    className: "bg-onboarding-staff text-onboarding-staff-foreground",
  },
  business: {
    Icon: Store,
    className: "bg-onboarding-business text-onboarding-business-foreground",
  },
  developer: {
    Icon: Code,
    className: "bg-onboarding-developer text-onboarding-developer-foreground",
  },
};

// A role's icon in its colored circle. `size` is the whole circle.
function RoleIcon({
  role,
  size,
}: {
  role: Exclude<OnboardingType, null>;
  size: number;
}) {
  const { Icon, className } = ROLE_ICONS[role];

  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <Icon size={size * 0.55} strokeWidth={1.75} />
    </span>
  );
}

export default function OnBoardingOptions() {
  const [selectedType, setSelectedType] = useState<OnboardingType>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { update } = useSession();
  const router = useRouter();

  async function completeOnboarding(
    onboardingIntent: Exclude<OnboardingType, null>,
  ) {
    return axios
      .patch<OnboardingResponse>("/api/onboarding", {
        onboardingIntent,
      })
      .then((response) => response.data);
  }

  async function handleContinue() {
    if (!selectedType || selectedType === "business") return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const onboardingToast = toast.promise<OnboardingResponse>(
        completeOnboarding(selectedType),
        {
          loading: "Completing onboarding...",
          success: {
            message: "Onboarding complete",
            description: "You are ready to continue.",
          },
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to complete onboarding.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description: "Something went wrong while completing onboarding.",
            };
          },
        },
      );

      await onboardingToast.unwrap();

      // Refresh the JWT so onboardingCompleted is true (see the business path).
      await update({});

      router.push("/businesses");
      router.refresh();
    } catch (error) {
      console.error("Failed to complete onboarding:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.error ?? "Failed to complete onboarding.",
        );
      } else {
        setErrorMessage("Failed to complete onboarding.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleBusinessSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = formData.get("name");
    const address = formData.get("address");

    if (typeof name !== "string" || !name.trim()) {
      setErrorMessage("A business name is required");
      return;
    }

    if (typeof address !== "string" || !address.trim()) {
      setErrorMessage("A location address is required");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const createBusinessToast = toast.promise<CreateBusinessResponse>(
        axios
          .post<CreateBusinessResponse>("/api/onboarding/business", {
            name: name.trim(),
            address: address.trim(),
          })
          .then((response) => response.data),
        {
          loading: "Creating your business...",
          success: (data) => ({
            message: "Business created",
            description: `${data.business.name} is ready to use.`,
          }),
          error: (error) => {
            if (axios.isAxiosError<{ error?: string }>(error)) {
              return {
                message: "Failed to create your business.",
                description:
                  error.response?.data?.error ??
                  `Status code: ${error.response?.status ?? "No response"}`,
              };
            }

            return {
              message: "Unexpected error.",
              description: "Something went wrong while creating your business.",
            };
          },
        },
      );

      await createBusinessToast.unwrap();

      /*
       * The business was created successfully, so now record why
       * the user originally joined and mark onboarding as complete.
       */
      await completeOnboarding("business");

      /*
       * Refresh the JWT/session now that the user has been
       * linked to the newly created business.
       *
       * Pass an object: update() with nothing only re-reads the old cookie,
       * so onboardingCompleted would stay false until the next sign-in.
       */
      await update({});

      /*
       * Onboarding is complete. All users now enter the app
       * through the business selection page.
       */
      router.push("/businesses");
      router.refresh();
    } catch (error) {
      console.error("Failed to complete business onboarding:", error);

      if (axios.isAxiosError<{ error?: string }>(error)) {
        setErrorMessage(
          error.response?.data?.error ??
            "Failed to complete business onboarding.",
        );
      } else {
        setErrorMessage("Failed to complete business onboarding.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-3">
      <div className="max-w-[1000px] h-fit border-[0.1rem] border-panel-border bg-panel rounded-lg mx-auto mt-10 overflow-hidden">
        <div className="relative overflow-hidden">
          {/* ################################ */}
          {/* ##### Role Selection Step ##### */}
          {/* ################################ */}
          <section
            className={`
              w-full px-5 py-5
              transition-all duration-700 ease-in-out
              ${
                selectedType
                  ? "absolute inset-x-0 top-0 -translate-x-full opacity-0 pointer-events-none"
                  : "relative translate-x-0 opacity-100"
              }
            `}
          >
            <div className="flex flex-col items-center">
              <h1 className="text-xl font-semibold">
                What best describes you?
              </h1>

              <p className="text-muted-foreground text-center mt-1 mb-5">
                Choose how you plan to use the platform. Don&apos;t worry, this
                selection does not affect your role when joining a business. We
                only use it to better understand how people use the platform, so
                please choose the option that best describes you.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
                {/* Staff */}
                <button
                  type="button"
                  className="flex flex-col border-[0.1rem] border-panel-border rounded-lg px-4 py-4 text-left hover:bg-muted transition-colors"
                  onClick={() => setSelectedType("staff")}
                >
                  <div className="flex justify-center">
                    <RoleIcon role="staff" size={60} />
                  </div>

                  <p className="font-semibold text-center mt-1">Staff</p>

                  <p className="flex-1 text-muted-foreground mt-2">
                    Join an existing business and view the information you have
                    access to.
                  </p>
                </button>

                {/* Business Owner */}
                <button
                  type="button"
                  className="flex flex-col border-[0.1rem] border-panel-border rounded-lg px-4 py-4 text-left hover:bg-muted transition-colors"
                  onClick={() => setSelectedType("business")}
                >
                  <div className="flex justify-center">
                    <RoleIcon role="business" size={60} />
                  </div>

                  <p className="font-semibold text-center mt-1">
                    Business Owner
                  </p>

                  <p className="flex-1 text-muted-foreground mt-2">
                    Create your business and locations, manage their
                    information, and invite your team.
                  </p>
                </button>

                {/* Developer */}
                <button
                  type="button"
                  className="flex flex-col border-[0.1rem] border-panel-border rounded-lg px-4 py-4 text-left hover:bg-muted transition-colors"
                  onClick={() => setSelectedType("developer")}
                >
                  <div className="flex justify-center">
                    <RoleIcon role="developer" size={60} />
                  </div>

                  <p className="font-semibold text-center mt-1">Developer</p>

                  <p className="flex-1 text-muted-foreground mt-2">
                    Join an existing business and build or maintain its website.
                  </p>
                </button>
              </div>
            </div>
          </section>

          {/* ############################## */}
          {/* ##### Selected Role Step ##### */}
          {/* ############################## */}

          <section
            className={`
              w-full px-5 py-5
              transition-all duration-700 ease-in-out
              ${
                selectedType
                  ? "relative translate-x-0 opacity-100"
                  : "absolute inset-x-0 top-0 translate-x-full opacity-0 pointer-events-none"
              }
            `}
          >
            <button
              type="button"
              className="flex flex-row items-center justify-center gap-2 text-business-card-link mb-5 disabled:opacity-50"
              onClick={() => {
                setSelectedType(null);
                setErrorMessage(null);
              }}
              disabled={isSubmitting}
            >
              <ArrowIcon direction="left" size={15} /> Back
            </button>

            {/* ################ */}
            {/* ##### Staff #### */}
            {/* ################ */}

            {selectedType === "staff" && (
              <div className="max-w-[600px] mx-auto flex flex-col items-center">
                <div className="flex justify-center">
                  <RoleIcon role="staff" size={70} />
                </div>

                <h2 className="text-xl font-semibold text-center mt-2">
                  Staff Access
                </h2>

                <p className="text-muted-foreground text-center mt-3">
                  Staff members join businesses through an invitation from an
                  existing business.
                </p>

                <p className="text-muted-foreground text-center mt-2">
                  Ask the business owner or an authorized administrator to
                  invite your account.
                </p>

                {errorMessage && (
                  <p className="w-full mt-3 text-error-box-foreground bg-error-box border-[0.1rem] border-error-box-border rounded-lg px-2 py-1">
                    {errorMessage}
                  </p>
                )}

                <button
                  className="mt-3 bg-save-button border-[0.1rem] border-save-button-border rounded-lg text-save-button-foreground px-3 py-1 opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="button"
                  onClick={handleContinue}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Continuing..." : "Continue"}
                </button>
              </div>
            )}

            {/* ######################### */}
            {/* ##### Business Owner #### */}
            {/* ######################### */}

            {selectedType === "business" && (
              <div className="max-w-[600px] mx-auto">
                <div className="flex justify-center">
                  <RoleIcon role="business" size={70} />
                </div>

                <h2 className="text-xl font-semibold text-center mt-2">
                  Create Your Business
                </h2>

                <p className="text-muted-foreground text-center mt-2 mb-5">
                  Start by creating your business and its first location.
                </p>

                <form
                  className="flex flex-col gap-4 rounded-lg border border-form-border bg-form-background p-4 text-form-foreground"
                  onSubmit={handleBusinessSubmit}
                >
                  {/* Business Name */}
                  <div>
                    <label className="font-semibold" htmlFor="business-name">
                      Business Name
                    </label>

                    <input
                      className="block w-full form-input rounded-lg px-3 py-2 mt-1 disabled:opacity-50"
                      id="business-name"
                      name="name"
                      type="text"
                      placeholder="Enter your business name"
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  {/* First Location */}
                  <div>
                    <label className="font-semibold" htmlFor="business-address">
                      First Location
                    </label>

                    <p className="text-sm text-muted-foreground mb-1">
                      Enter the address for your first business location.
                    </p>

                    <input
                      className="block w-full form-input rounded-lg px-3 py-2 disabled:opacity-50"
                      id="business-address"
                      name="address"
                      type="text"
                      placeholder="123 Main St"
                      disabled={isSubmitting}
                      required
                    />
                  </div>

                  {errorMessage && (
                    <p className="text-error-box-foreground bg-error-box border-[0.1rem] border-error-box-border rounded-lg px-2 py-1">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    className="mt-3 ml-auto bg-save-button border-[0.1rem] border-save-button-border rounded-lg text-save-button-foreground px-3 py-1 opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Creating..." : "Create Business"}
                  </button>
                </form>
              </div>
            )}

            {/* #################### */}
            {/* ##### Developer #### */}
            {/* #################### */}

            {selectedType === "developer" && (
              <div className="max-w-[600px] mx-auto flex flex-col items-center">
                <div className="flex justify-center">
                  <RoleIcon role="developer" size={70} />
                </div>

                <h2 className="text-xl font-semibold text-center mt-2">
                  Developer Access
                </h2>

                <p className="text-muted-foreground text-center mt-3">
                  Developers join an existing business through an invitation.
                </p>

                <p className="text-muted-foreground text-center mt-2">
                  Once invited, the business will appear in your account and you
                  can access the tools available to your developer role.
                </p>

                {/* Somewhere to start while waiting for an invitation. */}
                <Link
                  href="/documentation"
                  className="mt-3 inline-flex items-center gap-1 font-medium text-business-card-link opacity-75 transition-opacity hover:opacity-100"
                >
                  New to the API? Read the documentation
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>

                {errorMessage && (
                  <p className="w-full mt-3 text-error-box-foreground bg-error-box border-[0.1rem] border-error-box-border rounded-lg px-2 py-1">
                    {errorMessage}
                  </p>
                )}

                <button
                  className="mt-3 bg-save-button border-[0.1rem] border-save-button-border rounded-lg text-save-button-foreground px-3 py-1 opacity-75 transition-opacity hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  type="button"
                  onClick={handleContinue}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Continuing..." : "Continue"}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
