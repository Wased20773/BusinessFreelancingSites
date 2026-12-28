import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionDivider from "@/components/layout/SectionDivider";
import WorkerGallery from "@/components/ui/WorkerGallery";

export const metadata: Metadata = {
  title: "About Us | Business Platform",
  description: "Why Business Platform was built, and who is behind it.",
};

const SECTION = "mx-auto w-full max-w-[700px] px-5";

export default function AboutUsPage() {
  return (
    <main className="flex flex-col">
      <h1 className="mx-auto mb-8 w-fit px-5 !text-4xl">About Us</h1>

      <WorkerGallery />

      <SectionDivider />

      <section aria-labelledby="talk-heading" className={SECTION}>
        <h2 id="talk-heading" className="mb-2 !text-2xl">
          Let&apos;s Talk
        </h2>
        <p>
          Whether you&apos;re looking to establish your online presence or
          simplify how you manage your existing website, I&apos;d love to hear
          from you.
        </p>
        <Link
          href="/#contact"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-login-button px-6 py-3 font-semibold text-login-button-foreground"
        >
          Contact me
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
