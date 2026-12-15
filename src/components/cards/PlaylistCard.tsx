import Link from "next/link";
import { CoverArt } from "@/components/art/CoverArt";
import { PlayToggle } from "@/components/ui/PlayToggle";
import { Badge } from "@/components/ui/primitives";
import {
  formatCount,
  playlistTracks,
  type Playlist,
} from "@/lib/data";
import { cn } from "@/lib/utils";

export function PlaylistCard({
  playlist,
  className,
}: {
  playlist: Playlist;
  className?: string;
}) {
  const tracks = playlistTracks(playlist);
  return (
    <article className={cn("group min-w-0", className)}>
      <div className="relative">
        <Link
          href={`/playlists/${playlist.id}`}
          className="on-dark relative block aspect-square overflow-hidden rounded-[18px] bg-ink-800 sleeve-shadow"
          aria-label={playlist.title}
        >
          <CoverArt
            theme={playlist.theme}
            title={playlist.title}
            seed={playlist.id}
            meta
            className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/5 to-transparent" />
          <div className="absolute inset-x-3 top-3 flex items-center justify-between">
            <Badge tone="neutral" className="border-cream/20 bg-ink-950/40 backdrop-blur-md">
              {playlist.tag}
            </Badge>
          </div>
          <div className="absolute inset-x-3 bottom-3">
            <p className="line-clamp-2 text-[13px] leading-snug text-cream/75">
              {playlist.subtitle}
            </p>
          </div>
        </Link>
        <PlayToggle
          track={tracks[0]}
          list={tracks}
          size="md"
          className="absolute bottom-3 right-3 hidden translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        />
      </div>
      <div className="mt-3.5">
        <Link
          href={`/playlists/${playlist.id}`}
          className="block truncate text-[15px] font-semibold tracking-[-0.015em] text-cream transition-colors group-hover:text-leaf"
        >
          {playlist.title}
        </Link>
        <p className="mt-1 truncate text-[13px] text-secondary">
          {playlist.curator} · {formatCount(playlist.saves)} saves
        </p>
      </div>
    </article>
  );
}

export function PlaylistTile({
  playlist,
  className,
}: {
  playlist: Playlist;
  className?: string;
}) {
  const tracks = playlistTracks(playlist);
  return (
    <Link
      href={`/playlists/${playlist.id}`}
      className={cn(
        "group flex items-center gap-4 rounded-2xl border border-cream/[0.07] bg-cream/[0.025] p-2.5 transition-all duration-300 hover:border-cream/20 hover:bg-cream/[0.055]",
        className,
      )}
    >
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
        <CoverArt theme={playlist.theme} title={playlist.title} seed={playlist.id} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-cream">{playlist.title}</p>
        <p className="mt-0.5 truncate text-xs text-secondary">
          {tracks.length} tracks · {playlist.curator}
        </p>
      </div>
      <span className="mr-1 hidden shrink-0 sm:block">
        <PlayToggle track={tracks[0]} list={tracks} size="sm" variant="glass" />
      </span>
    </Link>
  );
}
