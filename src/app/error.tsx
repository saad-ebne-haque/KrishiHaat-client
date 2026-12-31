
"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f8faf7] px-5 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle size={34} />
        </div>

        <h1 className="mt-7 text-3xl font-bold text-[#1d3523]">
          Something went wrong
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#68766a]">
          An unexpected error occurred. Please try again.
        </p>

        <button
          onClick={() => reset()}
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-[#287a3d] px-6 text-sm font-semibold text-white transition hover:bg-[#1d5e2e]"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    </main>
  );
}
