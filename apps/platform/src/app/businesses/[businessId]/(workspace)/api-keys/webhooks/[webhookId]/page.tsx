"use client";

import { fadeInMotion } from "@/components/motion/listMotion";
import DetailPageSkeleton from "@/components/ui/DetailPageSkeleton";
import PageHeading from "@/components/ui/PageHeader";
import PageState from "@/components/ui/PageState";
import RequiredField from "@/components/ui/RequiredField";
import WebhookSecret from "@/components/ui/webhooks/WebhookSecret";
import { describeLastResult } from "@/components/ui/webhooks/webhookResult";
import { errorToast, getErrorMessage } from "@/lib/api/errorToast";
import {
  deleteWebhook,
  getWebhooks,
  replaceWebhookSecret,
  sendTestWebhook,
  updateWebhook,
} from "@/lib/api/webhooks";
import { ACCESS_LEVEL, type WebhookJson } from "@/types/types";
import { motion } from "motion/react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { SubmitEvent, useEffect, useState } from "react";
import { toast } from "sonner";

type Action = "save" | "test" | "secret" | "delete";

const OUTLINE_BUTTON =
  "shrink-0 rounded-lg border border-panel-divider px-4 py-2 opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-50";
const DANGER_BUTTON =
  "shrink-0 rounded-lg border border-danger-zone-border bg-danger-zone-button px-4 py-2 font-medium text-danger-zone-title opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-50";

export default function WebhookDetailsPage() {
  const { businessId, webhookId } = useParams<{
    businessId: string;
    webhookId: string;
  }>();
  const router = useRouter();
  const { data: session, status } = useSession();
  const canManage = session?.user?.accessLevel === ACCESS_LEVEL.developer;

  const [webhook, setWebhook] = useState<WebhookJson | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Only one action runs at a time.
  const [running, setRunning] = useState<Action | null>(null);
  const [confirming, setConfirming] = useState<"secret" | "delete" | null>(
    null,
  );

  const apiKeysPath = `/businesses/${businessId}/api-keys`;

  useEffect(() => {
    if (status !== "authenticated" || !canManage) return;

    let isCurrent = true;

    getWebhooks(businessId)
      .then((webhooks) => {
        if (!isCurrent) return;

        const found = webhooks.find(({ id }) => id === webhookId);

        setWebhook(found ?? null);
        if (!found) setErrorMessage("Webhook could not be found.");
      })
      .catch((error) => {
        if (!isCurrent) return;
        setErrorMessage(getErrorMessage(error, "Failed to load webhook."));
      })
      .finally(() => isCurrent && setIsFetching(false));

    return () => {
      isCurrent = false;
    };
  }, [businessId, webhookId, status, canManage]);

  async function run(action: Action, work: () => Promise<void>) {
    setRunning(action);
    setErrorMessage(null);

    try {
      await work();
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Something went wrong."));
    } finally {
      setRunning(null);
      setConfirming(null);
    }
  }

  function handleSave(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    void run("save", async () => {
      const saveToast = toast.promise(
        updateWebhook(businessId, webhookId, {
          name: String(formData.get("name") ?? ""),
          url: String(formData.get("url") ?? ""),
          isActive: formData.get("isActive") === "on",
        }),
        {
          loading: "Saving webhook...",
          success: "Webhook saved.",
          error: errorToast("Failed to save webhook.", businessId),
        },
      );

      setWebhook(await saveToast.unwrap());
    });
  }

  function handleTest() {
    void run("test", async () => {
      const result = await sendTestWebhook(businessId, webhookId);

      if (result.delivered) {
        toast.success("Test delivered.");
      } else {
        toast.error("Test failed.", {
          description: result.error ?? `Your site answered ${result.status}.`,
        });
      }

      setWebhook(
        (current) =>
          current && {
            ...current,
            lastSentAt: new Date().toISOString(),
            lastStatus: result.status,
            lastError: result.error,
          },
      );
    });
  }

  function handleReplaceSecret() {
    void run("secret", async () => {
      const replaced = await replaceWebhookSecret(businessId, webhookId);

      setWebhook(replaced.webhook);
      setSecret(replaced.secret);
      toast.success("Secret replaced.");
    });
  }

  function handleDelete() {
    void run("delete", async () => {
      await deleteWebhook(businessId, webhookId);

      toast.success("Webhook deleted.");
      setIsLoading(true);
      router.push(apiKeysPath);
    });
  }

  const pageState = PageState({
    status,
    isLoading,
    canView: canManage,
    pageTitle: "Webhook Management",
    reason: "Your current access level does not include webhook management.",
  });

  if (pageState) return pageState;

  if (isFetching) {
    return (
      <DetailPageSkeleton
        label="Loading webhook"
        sections={[3, 2, 2]}
        showDanger
      />
    );
  }

  if (!webhook) return <p className="p-5">{errorMessage}</p>;

  return (
    <motion.section
      {...fadeInMotion}
      className="relative mx-auto max-w-[1000px]"
      aria-labelledby="webhook-heading"
    >
      <PageHeading
        path={apiKeysPath}
        ariaLabel="Return to API keys"
        setIsLoading={setIsLoading}
        headingId="webhook-heading"
        heading="Go Back"
      />

      <div className="space-y-5 p-5 pt-0">
        <p className="mt-2 text-muted-foreground">
          View and manage the {webhook.name} webhook.
        </p>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-error-box-border bg-error-box px-3 py-2 text-error-box-foreground"
          >
            {errorMessage}
          </p>
        )}

        <form
          onSubmit={handleSave}
          className="rounded-xl border border-form-border bg-form-background p-5 text-form-foreground shadow-sm"
        >
          <h2 className="text-xl font-semibold">Settings</h2>

          <label className="mt-4 block font-semibold" htmlFor="webhook-name">
            Webhook Name <RequiredField />
          </label>

          <input
            id="webhook-name"
            name="name"
            type="text"
            defaultValue={webhook.name}
            disabled={running !== null}
            required
            className="mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50"
          />

          <label className="mt-5 block font-semibold" htmlFor="webhook-url">
            Address <RequiredField />
          </label>

          <input
            id="webhook-url"
            name="url"
            type="url"
            defaultValue={webhook.url}
            disabled={running !== null}
            required
            className="mt-1 block w-full rounded-lg form-input px-3 py-2 disabled:opacity-50"
          />

          <div className="mt-5 flex items-start justify-between gap-5">
            <div>
              <label className="font-semibold" htmlFor="webhook-active">
                Active
              </label>

              <p className="mt-1 text-sm text-muted-foreground">
                An inactive webhook gets no messages when something changes.
              </p>
            </div>

            <input
              id="webhook-active"
              name="isActive"
              type="checkbox"
              defaultChecked={webhook.isActive}
              disabled={running !== null}
              className="size-5 shrink-0"
            />
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={running !== null}
              className="rounded-lg border border-save-button-border bg-save-button px-4 py-2 text-save-button-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {running === "save" ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>

        <section className="rounded-xl border border-panel-border bg-panel p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Last Message</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {describeLastResult(webhook)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleTest}
              disabled={running !== null}
              className={OUTLINE_BUTTON}
            >
              {running === "test" ? "Sending..." : "Send Test"}
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-panel-border bg-panel p-5 shadow-sm">
          {secret ? (
            <WebhookSecret secret={secret} />
          ) : (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Secret</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {confirming === "secret"
                    ? "Replace it? The current secret stops working in 24 hours. Any older one stops now."
                    : "Lost it, or someone else saw it? Replace it. The current one keeps working for 24 hours."}
                </p>
              </div>

              <ConfirmButtons
                label="Replace Secret"
                busyLabel="Replacing..."
                className={OUTLINE_BUTTON}
                isConfirming={confirming === "secret"}
                isBusy={running === "secret"}
                disabled={running !== null}
                onAsk={() => setConfirming("secret")}
                onCancel={() => setConfirming(null)}
                onConfirm={handleReplaceSecret}
              />
            </div>
          )}
        </section>

        <section className="rounded-xl border border-danger-zone-border bg-danger-zone p-5 shadow-sm shadow-danger-zone-border">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-danger-zone-title">
                Delete Webhook
              </h2>

              <p className="mt-1 text-sm text-danger-zone-foreground">
                {confirming === "delete"
                  ? "Delete it? This can't be undone."
                  : "Your website will go back to updating when its saved copy expires."}
              </p>
            </div>

            <ConfirmButtons
              label="Delete Webhook"
              busyLabel="Deleting..."
              className={DANGER_BUTTON}
              isConfirming={confirming === "delete"}
              isBusy={running === "delete"}
              disabled={running !== null}
              onAsk={() => setConfirming("delete")}
              onCancel={() => setConfirming(null)}
              onConfirm={handleDelete}
            />
          </div>
        </section>
      </div>
    </motion.section>
  );
}

type ConfirmButtonsProps = {
  label: string;
  busyLabel: string;
  className: string;
  isConfirming: boolean;
  isBusy: boolean;
  disabled: boolean;
  onAsk: () => void;
  onCancel: () => void;
  onConfirm: () => void;
};

// The first click asks, the second one does it.
function ConfirmButtons(props: ConfirmButtonsProps) {
  const { label, busyLabel, className, isConfirming, isBusy, disabled } = props;

  if (!isConfirming) {
    return (
      <button
        key="ask"
        type="button"
        onClick={props.onAsk}
        disabled={disabled}
        className={className}
      >
        {label}
      </button>
    );
  }

  return (
    <div key="confirm" className="flex shrink-0 gap-2">
      <button
        type="button"
        onClick={props.onCancel}
        disabled={disabled}
        className={className}
      >
        Cancel
      </button>

      <button
        type="button"
        onClick={props.onConfirm}
        disabled={disabled}
        className={className}
      >
        {isBusy ? busyLabel : `Yes, ${label}`}
      </button>
    </div>
  );
}
