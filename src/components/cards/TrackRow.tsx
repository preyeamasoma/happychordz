"use client";

import Link from "next/link";
import { ListPlus, Play } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { LikeButton } from "@/components/ui/LikeButton";
import { Equalizer } from "@/components/ui/primitives";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { useToast } from "@/components/providers/ToastProvider";
import {
  formatCount,
  formatTime,
  getAlbum,
  getArtist,
  type Track,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type TrackRowProps = {
  track: Track;
  position: number;
  list: Track[];
  showAlbum?: boolean;
  showGenre?: boolean;
  showPlays?: boolean;
  className?: string;
};

export function TrackRow({
  track,
  position,
  list,
  showAlbum = true,
  showGenre = false,
  showPlays = false,
  className,
}: TrackRowProps) {
  const { current, isPlaying, toggleTrack, addToQueue } = usePlayer();
  const { pushToast } = useToast();
  const artist = getArtist(track.artistId);
  const album = getAlbum(track.albumId);
  const isCurrent = current?.id === track.id;
  const playing = isCurrent && isPlaying;

  return (
    <div
      className={cn(
        "group flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors duration-200 sm:gap-3",
        isCurrent ? "bg-cream/[0.055]" : "hover:bg-cream/[0.04]",
        className,
      )}
    >
      <div className="relative flex w-6 shrink-0 items-center justify-center">
        {playing ? (
          <span className="text-leaf">
            <Equalizer />
          </span>
        ) : (
          <span
            className={cn(
              "text-[12px] tabular-nums transition-opacity",
              isCurrent ? "text-leaf" : "text-secondary",
              "group-hover:opacity-0",
            )}
          >
            {position.toString().padStart(2, "0")}
          </span>
        )}
        <button
          type="button"
          onClick={() => toggleTrack(track, list)}
          aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
          className={cn(
            "absolute inset-0 flex items-center justify-center text-cream opacity-0 transition-opacity group-hover:opacity-100",
            playing && "hidden",
          )}
        >
          <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
        </button>
      </div>

      <Link
        href={`/albums/${track.albumId}`}
        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-cream/[0.06]"
        tabIndex={-1}
        aria-label={`Open the album ${album?.title ?? track.title}`}
      >
        <CoverArt theme={album?.theme ?? artist!.theme} title={track.title} seed={track.id} />
        <span className="absolute inset-0 bg-ink-950/0 transition-colors group-hover:bg-ink-950/20" />
      </Link>

      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => toggleTrack(track, list)}
          className={cn(
            "block max-w-full truncate text-left text-[13.5px] font-semibold leading-snug tracking-[-0.01em] transition-colors hover:underline hover:decoration-cream/30 hover:underline-offset-4",
            isCurrent ? "text-leaf" : "text-cream",
          )}
        >
          {track.title}
        </button>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-secondary">
          <Link
            href={`/artists/${track.artistId}`}
            className="truncate transition-colors hover:text-cream/80"
          >
            {artist?.name}
          </Link>
          {track.explicit ? (
            <span className="rounded-[3px] bg-cream/15 px-1 py-px text-[12px] font-bold leading-none text-secondary">
              E
            </span>
          ) : null}
        </div>
      </div>

      {showAlbum ? (
        <div className="hidden w-[22%] min-w-0 shrink-0 md:block">
          <Link
            href={`/albums/${track.albumId}`}
            className="block truncate text-xs text-secondary transition-colors hover:text-cream/75"
          >
            {album?.title}
          </Link>
        </div>
      ) : null}

      {showGenre ? (
        <div className="hidden w-[104px] shrink-0 lg:block">
          <span className="text-[12px] font-medium uppercase tracking-[0.1em] text-secondary">
            {track.genre}
          </span>
        </div>
      ) : null}

      {showPlays ? (
        <div className="hidden w-16 shrink-0 text-right text-xs tabular-nums text-secondary lg:block">
          {formatCount(track.plays)}
        </div>
      ) : null}

      <LikeButton trackId={track.id} title={`${track.title} · ${artist?.name}`} />

      <span className="w-9 shrink-0 text-right text-[12px] tabular-nums text-secondary">
        {formatTime(track.durationSec)}
      </span>

      <button
        type="button"
        onClick={() => {
          addToQueue(track);
          pushToast({
            title: "Added to queue",
            description: `${track.title} · ${artist?.name}`,
            accent: "aqua",
          });
        }}
        aria-label={`Add ${track.title} to queue`}
        title="Add to queue"
        className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-secondary transition-colors hover:bg-cream/[0.06] hover:text-cream sm:inline-flex"
      >
        <ListPlus className="h-4 w-4" />
      </button>
    </div>
  );
}

export function TrackList({
  list,
  showAlbum = true,
  showGenre = false,
  showPlays = false,
  header = true,
  className,
}: {
  list: Track[];
  showAlbum?: boolean;
  showGenre?: boolean;
  showPlays?: boolean;
  header?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      {header ? (
        <div className="mb-1 flex items-center gap-2.5 border-b border-cream/[0.07] px-2 pb-2.5 text-[12px] font-medium uppercase tracking-[0.16em] text-secondary sm:gap-3">
          <span className="w-6 shrink-0 text-center">#</span>
          <span className="w-11 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">Title</span>
          {showAlbum ? <span className="hidden w-[22%] shrink-0 md:block">Album</span> : null}
          {showGenre ? <span className="hidden w-[104px] shrink-0 lg:block">Genre</span> : null}
          {showPlays ? <span className="hidden w-16 shrink-0 text-right lg:block">Plays</span> : null}
          <span className="w-8 shrink-0" aria-hidden="true" />
          <span className="w-9 shrink-0 text-right">Time</span>
          <span className="hidden w-8 shrink-0 sm:block" aria-hidden="true" />
        </div>
      ) : null}
      <div className="mt-1 space-y-0.5">
        {list.map((track, index) => (
          <TrackRow
            key={`${track.id}-${index}`}
            track={track}
            position={index + 1}
            list={list}
            showAlbum={showAlbum}
            showGenre={showGenre}
            showPlays={showPlays}
          />
        ))}
      </div>
    </div>
  );
}
