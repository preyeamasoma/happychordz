"use client";

import Link from "next/link";
import { CoverArt } from "@/components/art/CoverArt";
import { PlayToggle } from "@/components/ui/PlayToggle";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Scroller } from "@/components/ui/Scroller";
import { useLibrary } from "@/components/providers/LibraryProvider";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { getAlbum, getArtist, getTrack, type Track } from "@/lib/data";

export function ContinueListening() {
  const { recents } = useLibrary();
  const { current, progress, duration } = usePlayer();
  const list = recents
    .map((id) => getTrack(id))
    .filter((track): track is Track => Boolean(track))
    .slice(0, 8);

  if (!list.length) return null;
  const queue = list;

  return (
    <section>
      <SectionHeader
        eyebrow="Continue"
        title="Pick up where you left off"
        description="Your last few listens, still warm."
        accent="#35D6C5"
        href="/library"
        actionLabel="Your library"
      />
      <Scroller trackClassName="gap-3.5 sm:gap-4">
        {list.map((track) => {
          const album = getAlbum(track.albumId);
          const artist = getArtist(track.artistId);
          const isCurrent = current?.id === track.id;
          const percent = isCurrent && duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;
          return (
            <article
              key={track.id}
              className="group w-[152px] shrink-0 sm:w-[172px]"
            >
              <div className="relative aspect-square overflow-hidden rounded-[16px] bg-ink-800 shadow-soft">
                <Link
                  href={`/albums/${track.albumId}`}
                  aria-label={`${track.title} on ${album?.title}`}
                  className="block h-full w-full"
                >
                  <CoverArt
                    theme={album?.theme ?? artist!.theme}
                    title={track.title}
                    seed={track.id}
                    className="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent opacity-60" />
                </Link>
                <PlayToggle
                  track={track}
                  list={queue}
                  size="sm"
                  className="absolute bottom-2.5 right-2.5 translate-y-1.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                />
                {percent > 0 ? (
                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-cream/15">
                    <span
                      className="block h-full bg-lime"
                      style={{ width: `${percent}%` }}
                    />
                  </span>
                ) : null}
              </div>
              <Link
                href={`/albums/${track.albumId}`}
                className="mt-2.5 block truncate text-[13px] font-semibold text-cream transition-colors group-hover:text-leaf"
              >
                {track.title}
              </Link>
              <p className="mt-0.5 truncate text-[11.5px] text-cream/40">{artist?.name}</p>
            </article>
          );
        })}
      </Scroller>
    </section>
  );
}
