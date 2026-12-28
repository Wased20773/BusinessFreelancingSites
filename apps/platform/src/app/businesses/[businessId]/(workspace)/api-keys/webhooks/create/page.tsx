"use client";

import { cardMotion, fadeInMotion } from "@/components/motion/listMotion";
import FormPageSkeleton from "@/components/ui/FormPageSkeleton";
import PageHeading from "@/components/ui/PageHeader";
import PageState from "@/components/ui/PageState";
import RequiredField from "@/components/ui/RequiredField";
import WebhookSecret from "@/components/ui/webhooks/WebhookSecret";
import { errorToast, getErrorMessage } from "@/lib/api/errorToast";
import { createWebhook } from "@/lib/api/webhooks";
import { ACCESS_LEVEL, type WebhookSecretResponse } from "@/types/types";
import { motion } from "motion/react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { SubmitEvent, useState } from "react";
import { toast } from "sonner";

export default function CreateWebhookPage() {
  const { businessId } = useParams<{ businessId: string }>();
  const router = useRouter();
  const { data: session, status } = useSession();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [created, setCreated] = useState<WebhookSecretResponse | null>(null);

  const apiKeysPath = `/businesses/${businessId}/api-keys`;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const createToast = toast.promise<WebhookSecretResponse>(
        createWebhook(businessId, {
          name: String(formData.get("name") ?? ""),
          url: String(formData.get("url") ?? ""),
        }),
        {
          loading: "Creating webhook...",
          success: "Webhook created.",
          error: errorToast("Failed to create webhook.", businessId),
        },
      );

      setCreated(await createToast.unwrap());
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Failed to create the webhook."));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status === "loading") {
    return (
      <FormPageSkeleton
        label="Loading new webhook form"
        fields={["input", "input"]}
        showDelete={false}
        maxWidthClass="max-w-[800px]"
      />
    );
  }

  const pageState = PageState({
    status,
    isLoading,
    canView: session?.user?.accessLevel === ACCESS_LEVEL.developer,
    pageTitle: "Creating Webhooks",
    reason: "Your current access level does not allow creating webhooks.",
  });

  if (pageState) return pageState;

  if (created) {
    return (
      <motion.section
        key="webhook-created"
        {...fadeInMotion}
        className="mx-auto max-w-[800px] p-5"
        aria-labelledby="webhook-created-heading"
      >
        <h1 id="webhook-created-heading" className="text-3xl font-semibold">
          Webhook Created
        </h1>

        <p className="mt-1 mb-6 text-muted-foreground">
          Save this secret now. You won&apos;t be able to view it again after
          leaving this page.
        </p>

        <motion.div
          {...cardMotion(1)}
          className="rounded-xl border border-panel-border bg-panel p-5 shadow-sm"
        >
          <p className="text-sm text-muted-foreground">Webhook Name</p>
          <p className="mt-1 font-semibold">{created.webhook.name}</p>

          <div className="my-5 border-t border-panel-border" />

          <WebhookSecret secret={created.secret} />

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                router.push(`${apiKeysPath}/webhooks/${created.webhook.id}`);
              }}
              className="rounded-lg border border-panel-divider px-4 py-2 opacity-75 transition-opacity hover:opacity-100"
            >
              Done
            </button>
          </div>
        </motion.div>
      </motion.section>
    );
  }

  return (
    <motion.section
      key="create-webhook"
      {...fadeInMotion}
      className="relative mx-auto max-w-[800px]"
      aria-labelledby="create-webhook-heading"
    >
      <PageHeading
        path={apiKeysPath}
        ariaLabel="Return to API keys"
        setIsLoading={setIsLoading}
        headingId="create-webhook-heading"
        heading="Go Back"
      />

      <div className="p-5 pt-0">
        <p className="mt-2 text-muted-foreground">
          We send a short message to this address after every save, so your
          website can show the change right away.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border border-form-border bg-form-background p-5 text-form-foreground shadow-sm"
        >
          <label className="font-semibold" htmlFor="webhook-name">
            Webhook Name <RequiredField />
          </label>

          <input
            id="webhook-name"
            name="name"
            type="text"
            placeholder="Main website"
            disabled={isSubmitting}
            required
            className="mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50"
          />

          <label className="mt-5 block font-semibold" htmlFor="webhook-url">
            Address <RequiredField />
          </label>

          <p className="mt-1 mb-2 text-sm text-muted-foreground">
            The page on your website that receives the message. It must start
            with https://
          </p>

          <input
            id="webhook-url"
            name="url"
            type="url"
            placeholder="https://example.com/api/webhook"
            disabled={isSubmitting}
            required
            className="block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50"
          />

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-error-box-foreground"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <Link
              href={apiKeysPath}
              className="rounded-lg border border-form-border px-4 py-2 opacity-75 transition-opacity hover:opacity-100"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-save-button-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Create Webhook"}
            </button>
          </div>
        </form>
      </div>
    </motion.section>
  );
}
