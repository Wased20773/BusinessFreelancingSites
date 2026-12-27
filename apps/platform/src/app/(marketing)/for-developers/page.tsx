import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/motion/FadeIn";
import SectionDivider from "@/components/layout/SectionDivider";
import { HowItWorks } from "@/components/ui/HowItWorks";
import { PUBLIC_API_ENDPOINTS } from "@/data/apiReference";
import { developerFeatures, developerSteps } from "@/data/forDevelopers";
import {
  buildFetchSnippet,
  getRequestBaseUrl,
} from "@/lib/api-reference/fetchSnippet";

export const metadata: Metadata = {
  title: "For Developers | Business Platform",
  description:
    "Build a business's website on its live menu, hours, contacts and socials with a read-only JSON API.",
};

// Shared button looks (same as the homepage hero's Get Started).
const PRIMARY_BUTTON =
  "inline-flex items-center gap-2 rounded-lg bg-login-button px-6 py-3 font-semibold text-login-button-foreground opacity-75 transition-opacity hover:opacity-100";
const SECONDARY_BUTTON =
  "inline-flex items-center gap-2 rounded-lg border border-panel-border px-6 py-3 font-semibold opacity-75 transition-opacity hover:opacity-100";

/*
 *   The homepage, in a developer style: why build on the platform, how it
 *   works, what's included, and the endpoints. It sells; Documentation
 *   teaches. See docs/homepage-pages.md.
 **/
export default async function ForDevelopersPage() {
  const fetchSnippet = buildFetchSnippet(await getRequestBaseUrl());

  return (
    <main className="flex flex-col">
      {/* Hero */}
      <section
        aria-labelledby="for-developers-heading"
        className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-10 px-5 pt-6 lg:grid-cols-2"
      >
        <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <p className="font-mono text-sm font-semibold text-api-ref-method">
            For Developers
          </p>
          <h1 id="for-developers-heading" className="!text-3xl">
            Your client&apos;s menu, hours and contacts as JSON.
          </h1>
          <p className="max-w-[45ch] text-muted-foreground">
            They edit their business in the dashboard. Your site reads it from
            one API and updates on its own, with no redeploys for a price
            change.
          </p>

          <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link href="/documentation" className={PRIMARY_BUTTON}>
              Read the docs
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/login" className={SECONDARY_BUTTON}>
              Get started
            </Link>
          </div>
        </div>

        <FadeIn direction="none">
          <pre className="overflow-x-auto rounded-xl bg-code-block p-5 text-sm text-code-block-foreground shadow-lg">
            <code>{fetchSnippet}</code>
          </pre>
        </FadeIn>
      </section>

      <SectionDivider />

      {/* How it works */}
      <HowItWorks
        id="developer-steps"
        heading="How It Works"
        steps={developerSteps}
      />

      <SectionDivider />

      {/* What's included */}
      <section
        aria-labelledby="included-heading"
        className="mx-auto w-full max-w-[1200px] px-5"
      >
        <h2 id="included-heading" className="mx-auto w-fit">
          What&apos;s Included
        </h2>

        <ul className="grid gap-4 sm:grid-cols-2">
          {developerFeatures.map(
            ({ title, description, icon: Icon, link }, idx) => (
              <FadeIn
                key={title}
                as="li"
                direction={idx % 2 === 0 ? "right" : "left"}
                offset={60}
                className="flex flex-col gap-2 rounded-2xl border border-panel-border bg-panel p-5 shadow-sm"
              >
                <span className="flex items-center gap-3">
                  <Icon size={24} aria-hidden="true" className="shrink-0" />
                  <h3 className="font-semibold">{title}</h3>
                </span>
                <p className="text-sm text-muted-foreground">{description}</p>
                {link && (
                  <Link
                    href={link.href}
                    className="mt-auto inline-flex w-fit items-center gap-1 text-sm font-medium text-api-ref-link opacity-75 transition-opacity hover:opacity-100"
                  >
                    {link.label}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </FadeIn>
            ),
          )}
        </ul>
      </section>

      <SectionDivider />

      {/* Endpoints at a glance */}
      <section
        aria-labelledby="endpoints-heading"
        className="mx-auto w-full max-w-[1000px] px-5"
      >
        <h2 id="endpoints-heading" className="mx-auto w-fit">
          Endpoints
        </h2>

        <ul className="divide-y divide-panel-border overflow-hidden rounded-2xl border border-panel-border bg-panel shadow-sm">
          {PUBLIC_API_ENDPOINTS.map((endpoint) => (
            <li key={endpoint.id}>
              <Link
                href={`/documentation#${endpoint.id}`}
                className="flex min-w-0 items-center gap-3 px-5 py-3 transition-colors hover:bg-muted"
              >
                <span className="rounded-md bg-api-ref-method-badge px-1.5 py-0.5 text-xs font-semibold text-api-ref-method">
                  {endpoint.method}
                </span>
                <code className="min-w-0 truncate font-mono text-sm">
                  {endpoint.path}
                </code>
                <span className="ml-auto hidden shrink-0 text-sm text-muted-foreground sm:inline">
                  {endpoint.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <SectionDivider />

      {/* Call to action */}
      <section
        aria-labelledby="developer-cta-heading"
        className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-4 px-5 text-center"
      >
        <h2 id="developer-cta-heading" className="mx-auto w-fit">
          Ready to Build?
        </h2>
        <p className="max-w-[50ch] text-muted-foreground">
          Read the documentation, or create an account and ask the business to
          add you as a developer.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/documentation" className={PRIMARY_BUTTON}>
            Read the docs
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/login" className={SECONDARY_BUTTON}>
            Get started
          </Link>
        </div>
      </section>
    </main>
  );
}
