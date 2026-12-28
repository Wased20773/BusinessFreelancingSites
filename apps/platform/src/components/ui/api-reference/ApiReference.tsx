import Link from "next/link";
import DownloadBusinessJsonButton from "@/components/ui/api-reference/DownloadBusinessJsonButton";
import DownloadJsonButton from "@/components/ui/api-reference/DownloadJsonButton";
import FieldTree from "@/components/ui/api-reference/FieldTree";
import ApiReferenceSidebar from "@/components/ui/api-reference/ApiReferenceSidebar";
import {
  PUBLIC_API_ENDPOINTS,
  PUBLIC_API_ERRORS,
} from "@/data/apiReference";
import {
  WEBHOOK_EXAMPLE,
  WEBHOOK_FIELDS,
  WEBHOOK_HEADERS,
} from "@/data/webhookReference";
import {
  buildFetchSnippet,
  getRequestBaseUrl,
} from "@/lib/api-reference/fetchSnippet";

type ApiReferenceProps = {
  /*
   * Set inside a business's workspace (the API Reference page).
   * Left out on the public Documentation page.
   */
  businessId?: string;
};

/*
 *   Developer reference for the public client-website API: the structure of
 *   every endpoint plus downloadable SAMPLE responses. Shared by:
 *
 *   - the workspace's API Reference page (with a businessId), and
 *   - the public /documentation page (without one).
 *
 *   Only the business-specific parts differ: the public page has no
 *   "Download Business JSON" button, its API Keys link goes to login, and its
 *   rate-limit note points to Pricing instead of the business's Billing page.
 *   See docs/homepage-pages.md.
 **/
export default async function ApiReference({ businessId }: ApiReferenceProps) {
  const isPublic = !businessId;

  const baseUrl = await getRequestBaseUrl();
  const fetchSnippet = buildFetchSnippet(baseUrl);

  // The public page has the sticky homepage header above it.
  const scrollMargin = isPublic ? "scroll-mt-28" : "scroll-mt-5";

  const sidebarEndpoints = PUBLIC_API_ENDPOINTS.map((endpoint) => ({
    id: endpoint.id,
    label: endpoint.title,
    method: endpoint.method,
  }));

  return (
    <section
      className="mx-auto max-w-[1250px] p-5"
      aria-labelledby="api-reference-heading"
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 id="api-reference-heading" className="text-3xl font-semibold">
            {isPublic ? "Documentation" : "API Reference"}
          </h1>

          <p className="mt-1 text-muted-foreground">
            The structure of every endpoint your website can call, with sample
            responses to build and test your template against.
          </p>
        </div>

        {businessId && <DownloadBusinessJsonButton businessId={businessId} />}
      </div>

      {/* Wide screens: the side menu on the left, the reference on the right.
          Small screens: the Endpoints button and its slide-in panel. */}
      <div className="lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-6">
        <ApiReferenceSidebar
          intro={{ id: "getting-started", label: "Getting started" }}
          items={[...sidebarEndpoints, { id: "webhooks", label: "Webhooks" }]}
          outro={{ id: "errors", label: "Errors" }}
          variant={isPublic ? "public" : "workspace"}
        />

        <div className="min-w-0 space-y-5">
          {/* Getting started */}
          <section
            id="getting-started"
            aria-labelledby="getting-started-heading"
            className={`${scrollMargin} rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6`}
          >
            <h2 id="getting-started-heading" className="text-lg font-semibold">
              Getting started
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Base URL</p>
                <code className="mt-1 block font-mono text-sm break-all">
                  {baseUrl}
                </code>
              </div>

              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Authentication</p>
                <code className="mt-1 block font-mono text-sm break-all">
                  Authorization: Bearer bp_your_api_key
                </code>
              </div>

              <div className="min-w-0 sm:col-span-2">
                <p className="text-sm text-muted-foreground">Location header</p>
                <p className="mt-1 text-sm">
                  Endpoints marked{" "}
                  <span className="rounded-md bg-api-ref-header-badge px-1.5 py-0.5 text-xs font-medium text-api-ref-header-badge-foreground">
                    x-location-id
                  </span>{" "}
                  also need{" "}
                  <code className="font-mono">x-location-id: LOCATION_ID</code>.
                  Get location ids from{" "}
                  <a href="#locations" className="text-api-ref-link underline">
                    Locations
                  </a>
                  .
                </p>
              </div>
            </div>

            <pre className="mt-5 overflow-x-auto rounded-lg bg-code-block p-4 text-sm text-code-block-foreground">
              <code>{fetchSnippet}</code>
            </pre>

            <ul className="mt-5 list-disc space-y-1.5 pl-5 text-sm">
              <li>
                The examples on this page are <strong>sample data</strong>
                {isPublic ? ", not a real business's records" : ", not this business's records"}
                . Your API key returns the real data in the same shape.
              </li>
              <li>
                Prices are <strong>strings</strong> (for example{" "}
                <code className="font-mono">&quot;3.5&quot;</code>). Format them
                with <code className="font-mono">Number(price).toFixed(2)</code>.
              </li>
              <li>
                Image fields (<code className="font-mono">imageKey</code>,{" "}
                <code className="font-mono">icon</code>) are signed URLs that
                expire 1 hour after the response. Use them directly and fetch the
                data again rather than storing them.
              </li>
              <li>
                Calling from browser JavaScript requires your site&apos;s origin
                in the key&apos;s allowed origins on the{" "}
                <Link
                  href={
                    businessId ? `/businesses/${businessId}/api-keys` : "/login"
                  }
                  className="text-api-ref-link underline"
                >
                  API Keys
                </Link>{" "}
                page{isPublic && " (log in to manage keys)"}. Server-side
                requests don&apos;t.
              </li>
              <li>
                Requests are rate limited, shared by all of a business&apos;s
                keys. The limits depend on the business&apos;s plan: see{" "}
                <Link
                  href={
                    businessId ? `/businesses/${businessId}/billing` : "/#pricing"
                  }
                  className="text-api-ref-link underline"
                >
                  {isPublic ? "Pricing" : "Billing"}
                </Link>{" "}
                for its limits.
              </li>
            </ul>
          </section>

          {/* Endpoints */}
          {PUBLIC_API_ENDPOINTS.map((endpoint) => (
            <section
              key={endpoint.id}
              id={endpoint.id}
              aria-labelledby={`${endpoint.id}-heading`}
              className={`${scrollMargin} rounded-2xl border border-panel-border bg-panel shadow-sm`}
            >
              <div className="border-b border-panel-divider px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id={`${endpoint.id}-heading`}
                    className="text-lg font-semibold"
                  >
                    {endpoint.title}
                  </h2>

                  {endpoint.requiresLocation && (
                    <span className="rounded-md bg-api-ref-header-badge px-1.5 py-0.5 text-xs font-medium text-api-ref-header-badge-foreground">
                      x-location-id
                    </span>
                  )}
                </div>

                <p className="mt-2 flex min-w-0 items-baseline gap-2">
                  <span className="rounded-md bg-api-ref-method-badge px-1.5 py-0.5 text-xs font-semibold text-api-ref-method">
                    {endpoint.method}
                  </span>
                  <code className="font-mono text-sm break-all">
                    {endpoint.path}
                  </code>
                </p>

                <p className="mt-2 text-sm text-muted-foreground">
                  {endpoint.description}
                </p>

                {endpoint.pathParams && (
                  <ul className="mt-2 space-y-1 text-sm">
                    {endpoint.pathParams.map((param) => (
                      <li key={param.name}>
                        <code className="font-mono font-semibold">
                          {`{${param.name}}`}
                        </code>{" "}
                        <span className="text-muted-foreground">
                          {param.description}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="px-5 py-5 sm:px-6">
                <h3 className="mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                  Response{" "}
                  {endpoint.responseType === "array"
                    ? "(an array of these objects)"
                    : "fields"}
                </h3>

                <FieldTree fields={endpoint.fields} />

                <details className="mt-5 rounded-lg border border-panel-border">
                  <summary className="cursor-pointer px-4 py-2 text-sm font-medium select-none hover:bg-muted">
                    Example response
                  </summary>

                  <div className="border-t border-panel-border p-3">
                    <div className="mb-3 flex justify-end">
                      <DownloadJsonButton
                        fileName={`${endpoint.id}.example.json`}
                        data={endpoint.example}
                        label="Download JSON"
                      />
                    </div>

                    <pre className="max-h-[480px] overflow-auto rounded-lg bg-code-block p-4 text-xs text-code-block-foreground">
                      <code>{JSON.stringify(endpoint.example, null, 2)}</code>
                    </pre>
                  </div>
                </details>
              </div>
            </section>
          ))}

          {/* Webhooks */}
          <section
            id="webhooks"
            aria-labelledby="webhooks-heading"
            className={`${scrollMargin} rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6`}
          >
            <h2 id="webhooks-heading" className="text-lg font-semibold">
              Webhooks
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Optional. After every save, we send a POST request to your site
              so it can clear its saved answers and show the change right away.
              Any 2xx answer means you got it. If your site doesn&apos;t answer,
              or answers 408, 429 or 5xx, we try up to 3 times. For the code,
              see the Webhooks guide in{" "}
              <Link href="/guides" className="text-api-ref-link underline">
                Guides
              </Link>
              .
            </p>

            <h3 className="mt-5 mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              Headers
            </h3>
            <FieldTree fields={WEBHOOK_HEADERS} />

            <h3 className="mt-5 mb-3 text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              Message fields
            </h3>
            <FieldTree fields={WEBHOOK_FIELDS} />

            <pre className="mt-5 overflow-x-auto rounded-lg bg-code-block p-4 text-xs text-code-block-foreground">
              <code>{JSON.stringify(WEBHOOK_EXAMPLE, null, 2)}</code>
            </pre>
          </section>

          {/* Errors */}
          <section
            id="errors"
            aria-labelledby="errors-heading"
            className={`${scrollMargin} rounded-2xl border border-panel-border bg-panel p-5 shadow-sm sm:p-6`}
          >
            <h2 id="errors-heading" className="text-lg font-semibold">
              Errors
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Errors return a JSON body of{" "}
              <code className="font-mono">{`{ "error": "message" }`}</code>.
            </p>

            <ul className="mt-4 space-y-2">
              {PUBLIC_API_ERRORS.map((error) => (
                <li key={error.status} className="flex gap-3 text-sm">
                  <code className="w-10 shrink-0 font-mono font-semibold">
                    {error.status}
                  </code>
                  <span>{error.when}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
