import Link from "next/link";
import { ArrowLeft, Compass, Search } from "lucide-react";
import { WaveMark } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center py-14 text-center">
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-violet/10 blur-[80px]" aria-hidden="true" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-lime text-espresso shadow-[0_16px_40px_-16px_rgba(196,243,107,0.7)]">
        <WaveMark className="text-[15px]" />
      </span>
      <p className="relative mt-7 font-display text-[86px] font-bold leading-none tracking-tightest text-secondary sm:text-[120px]">
        404
      </p>
      <h1 className="-mt-3 font-display text-[30px] font-semibold leading-tight tracking-tightest text-cream sm:text-[38px]">
        This track skipped.
      </h1>
      <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-secondary">
        The page you were looking for is not in the catalogue. It may have moved, or it may never
        have been pressed.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-cream px-5 text-sm font-semibold text-ink-950 transition-colors hover:bg-lime"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to discover
        </Link>
        <Link
          href="/explore"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-cream/15 px-5 text-sm font-medium text-cream/80 transition-colors hover:border-cream/30 hover:text-cream"
        >
          <Compass className="h-4 w-4" />
          Explore the catalogue
        </Link>
        <Link
          href="/search"
          className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-secondary transition-colors hover:text-cream"
        >
          <Search className="h-4 w-4" />
          Search
        </Link>
      </div>
      <p className="mt-10 text-[12px] uppercase tracking-[0.22em] text-secondary">
        Feel the music. Live the moment.
      </p>
    </div>
  );
}
