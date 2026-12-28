import { toast } from "sonner";

// The secret, shown once after it's created or replaced.
export default function WebhookSecret({ secret }: { secret: string }) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(secret);
      toast.success("Secret copied.");
    } catch {
      toast.error("Could not copy. Select the secret and copy it yourself.");
    }
  }

  return (
    <div>
      <label className="font-semibold" htmlFor="webhook-secret">
        Webhook Secret
      </label>

      <p className="mt-1 mb-2 text-sm text-muted-foreground">
        Add it to your website&apos;s env file as WEBHOOK_SECRET.
      </p>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="webhook-secret"
          type="text"
          value={secret}
          readOnly
          className="min-w-0 flex-1 rounded-lg form-input px-3 py-2 font-mono"
        />

        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded-lg border border-panel-divider px-4 py-2 opacity-75 transition-opacity hover:opacity-100"
        >
          Copy
        </button>
      </div>

      <div className="mt-5 rounded-lg border border-warning-banner-border bg-warning-banner p-4">
        <p className="font-semibold text-warning-banner-foreground">
          This secret will only be shown once.
        </p>

        <p className="mt-1 text-sm text-warning-banner-foreground">
          If you lose it, you can replace it with a new one.
        </p>
      </div>
    </div>
  );
}
