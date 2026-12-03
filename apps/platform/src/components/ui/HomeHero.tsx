import Link from "next/link";

export function HomeHero() {
  return (
    <section className="max-w-[1200px] mx-auto  w-full px-3">
      <div className="text-center">
        <h1 className="!text-3xl !font-normal">
          Manage your business in real time
        </h1>
      </div>
      <div className="h-[fill] flex flex-col items-center justify-between gap-2 text-center mt-4">
        <p className="text-stone-500">
          Update your website anytime, anywhere. Your menu, hours and prices,
          always up to date on your website.
        </p>

        <Link
          href="/login"
          className="w-fit rounded-lg px-6 py-3 bg-blue-500 text-white bg-teal-400 !text-teal-950 font-semibold"
        >
          Get Started
        </Link>

        {/* TODO: Demo Button? */}
      </div>
    </section>
  );
}
