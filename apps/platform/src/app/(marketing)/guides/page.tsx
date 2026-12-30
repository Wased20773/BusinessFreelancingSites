import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import { Check, Code, Store } from "lucide-react";
import ApiReferenceSidebar from "@/components/ui/api-reference/ApiReferenceSidebar";
import { CodeBlock } from "@/components/ui/guides/CodeBlock";
import { GuideIcon } from "@/components/ui/guides/GuideIcon";
import { backends } from "@/data/backends";
import { frontends } from "@/data/frontends";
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

function FrameworkCard({
  href,
  label,
  icon,
  isActive,
}: {
  href: string;
  label: string;
  icon: StaticImageData;
  isActive: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "true" : undefined}
      scroll={false}
      className={[
        "relative flex size-28 sm:size-35 flex-col items-center justify-center gap-2 rounded-md border p-3 transition-colors",
        isActive
          ? "border-foreground bg-guide-card-active"
          : "border-panel-border bg-guide-card hover:border-foreground/50",
      ].join(" ")}
    >
      <GuideIcon icon={icon} className="size-10 sm:size-12" />
      <span className="text-center text-xs sm:text-sm">{label}</span>
      {isActive && (
        <Check
          size={14}
          aria-hidden="true"
          className="absolute top-2 right-2"
        />
      )}
    </Link>
  );
}

export default async function GuidesPage({
  searchParams,
}: {
  searchParams: Promise<{
    audience?: string;
    frontend?: string;
    backend?: string;
  }>;
}) {
  // Anything other than "developer" falls back to owner.
  const params = await searchParams;
  const audience = params.audience === "developer" ? "developer" : "owner";

  // An unknown framework falls back to the first one.
  const frontendId =
    Object.keys(frontends).find((id) => id === params.frontend) ?? "nextjs";
  const frontend = frontends[frontendId];
  const backendId =
    frontend.backends.find((id) => id === params.backend) ??
    frontend.backends[0];
  const backend = backends[backendId];

  // The backend cards, grouped by language.
  const languages = [
    ...new Set(frontend.backends.map((id) => backends[id].language)),
  ].map((language) => ({
    language,
    ids: frontend.backends.filter((id) => backends[id].language === language),
  }));

  // Next.js runs with the site, and plain HTML is served by the backend.
  const needsConnect =
    Boolean(backend.port) && frontend.steps.connect.length > 0;

  // Swaps the framework steps in, shared steps stay as they are.
  const shownGuides = guides[audience].map((guide) => ({
    ...guide,
    steps: guide.steps.flatMap((step) => {
      if ("frontend" in step) {
        if (step.frontend === "connect" && !needsConnect) return [];
        return frontend.steps[step.frontend];
      }
      if ("backend" in step) {
        if (step.backend === "servePage" && needsConnect) return [];
        return backend.steps[step.backend];
      }
      return [step];
    }),
  }));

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
            {/* Framework cards, developers only */}
            {audience === "developer" && (
              <nav
                aria-label="Framework"
                className="flex flex-col gap-6 rounded-2xl border border-panel-border bg-guide p-5 sm:p-6"
              >
                <div>
                  <h2 className="!text-base">Frontend</h2>
                  <ul className="mt-3 flex flex-wrap gap-3">
                    {Object.entries(frontends).map(([id, { label, icon }]) => (
                      <li key={id}>
                        <FrameworkCard
                          href={`/guides?audience=developer&frontend=${id}&backend=${backendId}`}
                          label={label}
                          icon={icon}
                          isActive={id === frontendId}
                        />
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Next.js is already the server */}
                {frontend.backends.length > 1 && (
                  <div>
                    <h2 className="!text-base">Backend</h2>
                    {languages.map(({ language, ids }) => (
                      <div key={language} className="mt-3">
                        <h3 className="!text-sm text-muted-foreground">
                          {language}
                        </h3>
                        <ul className="mt-2 flex flex-wrap gap-3">
                          {ids.map((id) => (
                            <li key={id}>
                              <FrameworkCard
                                href={`/guides?audience=developer&frontend=${frontendId}&backend=${id}`}
                                label={backends[id].label}
                                icon={backends[id].icon}
                                isActive={id === backendId}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </nav>
            )}

            {shownGuides.map((guide, guideIdx) => (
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
                    {guide.steps.length}{" "}
                    {guide.steps.length === 1 ? "step" : "steps"}
                  </p>
                </header>

                <ol>
                  {guide.steps.map((step, stepIdx) => {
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

                          {step.codes?.map((block, blockIdx) => {
                            const label =
                              typeof block.label === "function"
                                ? block.label(backend.port)
                                : block.label;

                            return (
                              <CodeBlock
                                key={blockIdx}
                                label={label}
                                code={block.code(baseUrl, backend.port)}
                                typescript={
                                  block.typescript && {
                                    label: block.typescript.label,
                                    code: block.typescript.code(
                                      baseUrl,
                                      backend.port,
                                    ),
                                  }
                                }
                                typescriptOnly={block.typescriptOnly}
                              />
                            );
                          })}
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
