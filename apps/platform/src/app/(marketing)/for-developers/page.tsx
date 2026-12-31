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
  "inline-flex items-center gap-2 rounded-lg bg-login-button px-6 py-3 font-semibold text-login-button-foreground";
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
        <h2 id="included-heading" className="mx-auto w-fit mb-5">
          What&apos;s Included
        </h2>

        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {developerFeatures.map(
            ({ title, description, icon: Icon, link }, idx) => (
              <FadeIn
                key={title}
                as="li"
                delay={idx * 0.1}
                className="flex flex-col gap-2"
              >
                <Icon
                  aria-hidden="true"
                  className="size-6 text-api-ref-method"
                />
                <h3 className="mt-1 !text-lg text-developer-page-foreground">
                  {title}
                </h3>
                <p className="text-developer-page-muted-foreground">
                  {description}
                </p>
                {link && (
                  <Link
                    href={link.href}
                    className="inline-flex w-fit items-center gap-1 text-sm font-medium text-api-ref-link opacity-75 transition-opacity hover:opacity-100"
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
        className="mx-auto w-full max-w-[1200px] px-5"
      >
        <h2 id="endpoints-heading" className="mx-auto w-fit">
          Endpoints
        </h2>
        <p className="mb-5 text-center text-muted-foreground">
          Every endpoint is a GET request. Pick one to see its response.
        </p>

        <FadeIn>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {PUBLIC_API_ENDPOINTS.map((endpoint) => (
              <li
                key={endpoint.id}
                className="min-w-0 border-t border-developer-page-border"
              >
                <Link
                  href={`/documentation#${endpoint.id}`}
                  className="group flex flex-col gap-1 py-4"
                >
                  <span className="font-semibold text-developer-page-foreground group-hover:text-api-ref-link">
                    {endpoint.title}
                  </span>
                  <code className="truncate font-mono text-sm text-developer-page-muted-foreground">
                    {endpoint.path}
                  </code>
                </Link>
              </li>
            ))}
          </ul>
        </FadeIn>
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
