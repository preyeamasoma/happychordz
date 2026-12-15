"use client";

import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[62vh] items-center justify-center">
      <div className="w-full max-w-md rounded-hero border border-cream/10 bg-cream/[0.025] p-8 text-center">
        <p className="eyebrow text-coral">Signal dropped</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tightest text-cream">
          That track skipped.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-secondary">
          Something went wrong while loading this part of the catalogue. Try the room again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-cream px-4 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-cream/15 px-4 text-sm font-medium text-cream/70 transition-colors hover:border-cream/30 hover:text-cream"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Discover
          </Link>
        </div>
      </div>
    </div>
  );
}
