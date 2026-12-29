import type { Metadata } from "next";
import Link from "next/link";
import { Code, Store } from "lucide-react";
import ApiReferenceSidebar from "@/components/ui/api-reference/ApiReferenceSidebar";
import { CopyCodeButton } from "@/components/ui/guides/CopyCodeButton";
import { guides } from "@/data/guides";
import { getRequestBaseUrl } from "@/lib/api-reference/fetchSnippet";

export const metadata: Metadata = {
  title: "Guides | Business Platform",
  description: "Step-by-step setup for business owners and developers.",
};

const AUDIENCES = [
  {
    value: "owner",
    label: "Owner",
    icon: Store,
    summary:
      "Set up your business and keep its menu, hours and contacts up to date.",
  },
  {
    value: "developer",
    label: "Developer",
    icon: Code,
    summary: "Connect a website to a business's data with one API key.",
  },
] as const;

export default async function GuidesPage({
  searchParams,
}: {
  searchParams: Promise<{ audience?: string }>;
}) {
  // Anything other than "developer" falls back to owner.
  const audience =
    (await searchParams).audience === "developer" ? "developer" : "owner";
  const baseUrl = await getRequestBaseUrl();
  const selected = AUDIENCES.find(({ value }) => value === audience)!;

  return (
    <main className="flex flex-col">
      <section
        aria-labelledby="guides-heading"
        className="mx-auto w-full max-w-[1250px] px-5 pt-6"
      >
        {/* Intro */}
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 id="guides-heading">Guides</h1>
          <p className="max-w-[55ch] text-muted-foreground">
            Short, step-by-step walkthroughs to get you set up, whether you run
            the business or build its website.
          </p>
        </div>

        {/* Audience switch */}
        <div className="mt-6 flex flex-col items-center gap-3">
          <nav
            aria-label="Guide audience"
            className="inline-flex rounded-xl border border-panel-border bg-panel p-1 shadow-sm"
          >
            {AUDIENCES.map(({ value, label, icon: Icon }) => {
              const isActive = audience === value;

              return (
                <Link
                  key={value}
                  href={`/guides?audience=${value}`}
                  aria-current={isActive ? "page" : undefined}
                  scroll={false}
                  className={[
                    "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-opacity",
                    isActive
                      ? "bg-muted"
                      : "text-muted-foreground opacity-75 hover:opacity-100",
                  ].join(" ")}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
          </nav>
          <p className="text-sm text-muted-foreground">{selected.summary}</p>
        </div>

        {/* Guides */}
        <div className="mt-10 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-6">
          <ApiReferenceSidebar
            key={audience}
            items={guides[audience].map(({ id, title }) => ({
              id,
              label: title,
            }))}
            variant="public"
            label="Guides"
          />

          <div className="flex min-w-0 flex-col gap-6">
            {/* Selector (cards) for dev audience only*/}
            {/* Frontend Frameworks */}

            {/* Load possible Backend Frameworks (cards) organized by languages (JS/TS, Java, C#, Python, etc) */}
            {guides[audience].map((guide, guideIdx) => (
              <article
                key={guide.id}
                id={guide.id}
                aria-labelledby={`${guide.id}-heading`}
                className="scroll-mt-28 rounded-2xl border border-panel-border bg-guide p-5 sm:p-6"
              >
                <header className="mb-6 flex items-end justify-between gap-4 border-b border-panel-border pb-4">
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">
                      Guide {guideIdx + 1}
                    </p>
                    <h2 id={`${guide.id}-heading`} className="!text-xl">
                      {guide.title}
                    </h2>
                  </div>
                  <p className="shrink-0 text-sm text-muted-foreground">
                    {guide.steps.length} steps
                  </p>
                </header>

                <ol>
                  {guide.steps.map((step, stepIdx) => {
                    const code = step.code?.(baseUrl);

                    return (
                      <li
                        key={step.title}
                        className="group relative flex gap-4 pb-8 last:pb-0"
                      >
                        {/* Line to the next step */}
                        <span
                          aria-hidden="true"
                          className="absolute top-9 bottom-1 left-4 w-px -translate-x-1/2 bg-panel-border group-last:hidden"
                        />
                        <span
                          aria-hidden="true"
                          className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-guide-step text-sm font-semibold text-guide-step-foreground"
                        >
                          {stepIdx + 1}
                        </span>

                        <div className="min-w-0 flex-1 pt-1">
                          <h3 className="!text-base">{step.title}</h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {step.description}
                          </p>

                          {code && (
                            <div className="mt-3 overflow-hidden rounded-xl bg-code-block text-code-block-foreground shadow-sm">
                              <div className="flex items-center justify-between border-b border-code-block-foreground/15 px-4 py-2">
                                <span className="font-mono text-xs">
                                  {step.codeLabel}
                                </span>
                                <CopyCodeButton code={code} />
                              </div>
                              <pre className="overflow-x-auto p-4 text-sm">
                                <code>{code}</code>
                              </pre>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
