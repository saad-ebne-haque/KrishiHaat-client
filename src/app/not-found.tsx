
import Link from "next/link";
import { ArrowLeft, Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f8faf7] px-5 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf3e7] text-[#287a3d]">
          <Sprout size={34} />
        </div>

        <p className="mt-7 text-sm font-bold tracking-[3px] text-[#287a3d]">
          ERROR 404
        </p>

        <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#1d3523] sm:text-5xl">
          Page not found
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#68766a]">
          Looks like this page has gone missing. Let&apos;s get you back to fresh
          harvests.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-[#287a3d] px-6 text-sm font-semibold text-white transition hover:bg-[#1d5e2e]"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </div>
    </main>
  );
}
