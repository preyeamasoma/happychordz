import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { formatCount, type Artist } from "@/lib/data";
import { cn } from "@/lib/utils";

export function ArtistCard({
  artist,
  align = "left",
  className,
  showMeta = true,
}: {
  artist: Artist;
  align?: "left" | "center";
  className?: string;
  showMeta?: boolean;
}) {
  return (
    <article
      className={cn(
        "group w-full min-w-0",
        align === "center" && "text-center",
        className,
      )}
    >
      <Link
        href={`/artists/${artist.id}`}
        className="block"
        aria-label={`${artist.name} — ${artist.tagline}`}
      >
        <div className="relative">
          <div
            className="absolute -inset-2 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
            style={{ background: artist.accent }}
            aria-hidden="true"
          />
          <div className="relative aspect-square overflow-hidden rounded-full p-[5px] transition-transform duration-500 ease-out group-hover:scale-[1.025]">
            <div
              className="absolute inset-0 rounded-full opacity-40 transition-opacity duration-500 group-hover:opacity-80"
              style={{
                background: `conic-gradient(from 140deg, ${artist.accent}, transparent 40%, ${artist.theme.b} 75%, transparent)`,
              }}
              aria-hidden="true"
            />
            <div className="relative h-full w-full overflow-hidden rounded-full ring-1 ring-cream/10">
              <CoverArt
                theme={artist.theme}
                title={artist.name}
                seed={artist.id}
                portrait
                className="transition-transform duration-[1100ms] ease-out group-hover:scale-105"
              />
            </div>
          </div>
        </div>

        <div className={cn("mt-4 flex items-center gap-1.5", align === "center" && "justify-center")}>
          <h3 className="truncate font-display text-[15px] font-semibold tracking-[-0.02em] text-cream transition-colors group-hover:text-leaf">
            {artist.name}
          </h3>
          {artist.verified ? (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-aqua" strokeWidth={2.4} />
          ) : null}
        </div>
        {showMeta ? (
          <p className={cn("mt-1 truncate text-xs text-secondary", align === "center" && "mx-auto")}>
            {artist.genres[0]} · {formatCount(artist.monthlyListeners)} listeners
          </p>
        ) : null}
      </Link>
    </article>
  );
}
