import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import type { Genre, Mood } from "@/lib/data";
import { cn, pluralize } from "@/lib/utils";

export function GenreCard({
  genre,
  className,
  large = false,
}: {
  genre: Genre;
  className?: string;
  large?: boolean;
}) {
  return (
    <Link
      href={`/explore?genre=${genre.slug}`}
      className={cn(
        "on-dark group relative block overflow-hidden rounded-panel border border-cream/10 p-5 transition-all duration-500 ease-out hover:border-cream/25",
        large ? "min-h-[220px]" : "min-h-[168px]",
        className,
      )}
      style={{
        background: `linear-gradient(150deg, ${genre.theme.base} 0%, ${genre.theme.base} 40%, ${genre.theme.a}22 100%)`,
      }}
    >
      <div className="absolute -bottom-14 -right-12 h-44 w-44 rotate-[-8deg] overflow-hidden rounded-[26px] opacity-80 transition-all duration-700 ease-out group-hover:rotate-0 group-hover:scale-105">
        <CoverArt theme={genre.theme} seed={genre.slug} title={genre.name} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/55 via-transparent to-transparent" />

      <div className="relative flex h-full flex-col justify-between gap-8">
        <div className="flex items-start justify-between gap-4">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: genre.theme.a }}
            aria-hidden="true"
          />
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/15 bg-ink-950/30 text-cream/70 backdrop-blur-md transition-all duration-300 group-hover:border-cream/40 group-hover:bg-cream group-hover:text-ink-950">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
        <div className="relative">
          <h3
            className={cn(
              "font-display font-semibold tracking-[-0.035em] text-cream",
              large ? "text-3xl" : "text-[22px]",
            )}
          >
            {genre.name}
          </h3>
          <p className="mt-1.5 max-w-[70%] text-[13px] leading-snug text-secondary">
            {genre.blurb}
          </p>
          <p className="mt-3 text-[12px] font-medium uppercase tracking-[0.16em] text-secondary">
            {pluralize(genre.count, "release")}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function MoodTile({ mood, className }: { mood: Mood; className?: string }) {
  return (
    <Link
      href={`/moodmatch?mood=${mood.id}`}
      className={cn(
        "on-dark group relative flex min-h-[166px] flex-col justify-between overflow-hidden rounded-panel border border-cream/10 p-5 transition-all duration-500 ease-out hover:border-cream/25",
        className,
      )}
      style={{
        background: `linear-gradient(140deg, ${mood.theme.base} 0%, ${mood.theme.base} 45%, ${mood.theme.a}26 100%)`,
      }}
    >
      <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full opacity-70 blur-[2px] transition-transform duration-700 ease-out group-hover:scale-110">
        <div className="h-full w-full overflow-hidden rounded-full">
          <CoverArt theme={mood.theme} seed={mood.id} title={mood.name} />
        </div>
      </div>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(60% 80% at 100% 100%, ${mood.accent}22, transparent 70%)`,
        }}
      />
      <div className="relative flex items-center gap-2">
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: mood.accent }}
          aria-hidden="true"
        />
        <span className="text-[12px] font-medium uppercase tracking-[0.18em] text-secondary">
          {mood.energy} energy
        </span>
      </div>
      <div className="relative">
        <h3 className="font-display text-[26px] font-semibold leading-none tracking-[-0.04em] text-cream">
          {mood.name}
        </h3>
        <p className="mt-2 max-w-[62%] text-[13px] leading-snug text-secondary">{mood.blurb}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-cream/70 transition-colors group-hover:text-leaf">
          Start a mix
          <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
