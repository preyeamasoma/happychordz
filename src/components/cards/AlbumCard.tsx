import Link from "next/link";
import { CoverArt } from "@/components/art/CoverArt";
import { PlayToggle } from "@/components/ui/PlayToggle";
import { albumTracks, getArtist, type Album } from "@/lib/data";
import { cn } from "@/lib/utils";

export function AlbumCard({
  album,
  className,
  meta = true,
}: {
  album: Album;
  className?: string;
  meta?: boolean;
}) {
  const artist = getArtist(album.artistId);
  const list = albumTracks(album.id);

  return (
    <article className={cn("group min-w-0", className)}>
      <div className="relative">
        <Link
          href={`/albums/${album.id}`}
          aria-label={`${album.title} by ${artist?.name}`}
          className="on-dark relative block aspect-square overflow-hidden rounded-[18px] bg-ink-800 sleeve-shadow"
        >
          <CoverArt
            theme={album.theme}
            title={album.title}
            seed={album.id}
            meta={meta}
            className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-95" />
          <span className="absolute left-3 top-3 rounded-full border border-cream/15 bg-ink-950/45 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-cream/80 backdrop-blur-md">
            {album.kind}
          </span>
        </Link>
        <PlayToggle
          track={list[0]}
          list={list}
          size="md"
          className="absolute bottom-3 right-3 translate-y-2 opacity-100 transition-all duration-300 ease-out focus-visible:translate-y-0 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        />
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/albums/${album.id}`}
            className="block truncate text-[15px] font-semibold leading-snug tracking-[-0.015em] text-cream transition-colors group-hover:text-leaf"
          >
            {album.title}
          </Link>
          <div className="mt-1 flex items-center gap-1.5 text-[13px] text-secondary">
            <Link
              href={`/artists/${album.artistId}`}
              className="truncate transition-colors hover:text-cream/80"
            >
              {artist?.name}
            </Link>
            <span aria-hidden="true" className="text-secondary">
              ·
            </span>
            <span className="tabular-nums">{album.year}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
