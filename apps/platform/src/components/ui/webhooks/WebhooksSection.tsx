"use client";

import { listRowMotion } from "@/components/motion/listMotion";
import Skeleton, { SkeletonRows } from "@/components/ui/Skeleton";
import { getWebhooks } from "@/lib/api/webhooks";
import type { WebhookJson } from "@/types/types";
import { Webhook } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { describeLastResult } from "./webhookResult";

const MotionLink = motion.create(Link);

type WebhooksSectionProps = {
  businessId: string;
  canManage: boolean;
  setIsLoading: (isLoading: boolean) => void;
};

export default function WebhooksSection({
  businessId,
  canManage,
  setIsLoading,
}: WebhooksSectionProps) {
  const [webhooks, setWebhooks] = useState<WebhookJson[] | null>(null);
  const [hasFailed, setHasFailed] = useState<boolean>(false);

  useEffect(() => {
    let isCurrent = true;

    getWebhooks(businessId)
      .then((data) => isCurrent && setWebhooks(data))
      .catch((error) => {
        console.error("Failed to load webhooks:", error);
        if (isCurrent) setHasFailed(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [businessId]);

  return (
    <section
      aria-labelledby="webhooks-heading"
      className="overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-panel-divider px-5 py-4 sm:px-6">
        <div>
          <h2 id="webhooks-heading" className="text-lg font-semibold">
            Webhooks
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Tell your website the moment something changes, so visitors see it
            right away.
          </p>
        </div>

        {webhooks ? (
          <span className="rounded-lg bg-api-key-count px-2.5 py-1 text-sm tabular-nums">
            {webhooks.length} {webhooks.length === 1 ? "webhook" : "webhooks"}
          </span>
        ) : (
          !hasFailed && <Skeleton className="h-7 w-24 rounded-lg" />
        )}
      </div>

      <div className="px-5 py-5 sm:px-6">
        {hasFailed ? (
          <div className="rounded-lg border border-error-box-border bg-error-box p-4">
            <p role="alert" className="text-sm text-error-box-foreground">
              Failed to load webhooks.
            </p>
          </div>
        ) : !webhooks ? (
          <SkeletonRows rows={2} label="Loading webhooks" />
        ) : webhooks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-panel-divider bg-muted px-5 py-8 text-center">
            <Webhook
              size={28}
              aria-hidden="true"
              className="mx-auto mb-3 opacity-60"
            />

            <p className="font-semibold">No webhooks created</p>

            <p className="mt-1 text-sm text-muted-foreground">
              {canManage
                ? "They're optional. Without one, your website updates when its saved copy expires."
                : "This business does not currently have any webhooks."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {webhooks.map((webhook, index) => {
              const content = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-api-key-icon">
                        <Webhook size={20} aria-hidden="true" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {webhook.name}
                        </p>

                        <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
                          {webhook.url}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium ${
                        webhook.isActive
                          ? "bg-status-active text-status-active-foreground"
                          : "bg-status-inactive text-status-inactive-foreground"
                      }`}
                    >
                      {webhook.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="mt-3 border-t border-panel-border pt-2 text-xs text-muted-foreground">
                    {describeLastResult(webhook)}
                  </p>
                </>
              );

              return canManage ? (
                <MotionLink
                  key={webhook.id}
                  {...listRowMotion(index)}
                  href={`/businesses/${businessId}/api-keys/webhooks/${webhook.id}`}
                  className="block rounded-lg border border-panel-border p-3 transition-colors hover:bg-muted"
                  onClick={() => setIsLoading(true)}
                >
                  {content}
                </MotionLink>
              ) : (
                <motion.div
                  key={webhook.id}
                  {...listRowMotion(index)}
                  className="rounded-lg border border-panel-border p-3"
                >
                  {content}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
