"use client";

import Link from "next/link";
import {
  ChevronUp,
  Heart,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { useLibrary } from "@/components/providers/LibraryProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { SeekSlider, VolumeSlider } from "@/components/player/Slider";
import { Equalizer, IconButton } from "@/components/ui/primitives";
import { formatTime, getAlbum, getArtist } from "@/lib/data";
import { cn } from "@/lib/utils";

export function PlayerBar({ onExpand }: { onExpand: () => void }) {
  const {
    current,
    queue,
    isPlaying,
    progress,
    duration,
    volume,
    muted,
    shuffle,
    repeat,
    queueOpen,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    setQueueOpen,
  } = usePlayer();
  const { isLiked, toggleLike } = useLibrary();
  const { pushToast } = useToast();

  if (!current) return null;

  const artist = getArtist(current.artistId);
  const album = getAlbum(current.albumId);
  const liked = isLiked(current.id);
  const percent = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

  return (
    <>
      {/* Compact mobile transport ---------------------------------- */}
      <div className="fixed inset-x-0 bottom-[var(--nav-h)] z-50 lg:hidden">
        <div className="relative border-t border-espresso/20 bg-paper">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-espresso/10">
            <div
              className="h-full bg-rose transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex h-[58px] items-center gap-2 px-3">
            <button
              type="button"
              onClick={onExpand}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              aria-label="Open full player"
            >
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[4px] border border-espresso/20">
                <CoverArt theme={album?.theme ?? artist!.theme} title={current.title} seed={current.id} />
              </div>
              <div className="min-w-0">
                <p
                  className={cn(
                    "flex items-center gap-1.5 truncate text-[12px] font-bold",
                    isPlaying ? "text-espresso" : "text-espresso/65",
                  )}
                >
                  {isPlaying ? <Equalizer className="h-2.5 text-rose" /> : null}
                  {current.title}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-espresso/45">{artist?.name}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                const added = toggleLike(current.id);
                pushToast({
                  title: added ? "Saved to Liked Songs" : "Removed from Liked Songs",
                  description: `${current.title} · ${artist?.name}`,
                  accent: added ? "coral" : "lime",
                });
              }}
              aria-label={liked ? "Remove from liked songs" : "Save to liked songs"}
              className={cn(
                "press flex h-9 w-9 items-center justify-center rounded-[4px]",
                liked ? "text-rose" : "text-espresso/40",
              )}
            >
              <Heart className="h-[17px] w-[17px]" fill={liked ? "currentColor" : "none"} />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="press flex h-9 w-9 items-center justify-center rounded-[5px] bg-espresso text-lime"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
              )}
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next track"
              className="press flex h-9 w-9 items-center justify-center rounded-[4px] text-espresso/55"
            >
              <SkipForward className="h-[17px] w-[17px]" fill="currentColor" strokeWidth={0} />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop transport ----------------------------------------- */}
      <div className="fixed inset-x-0 bottom-0 z-50 hidden h-[var(--player-h)] border-t-2 border-espresso/20 bg-paper lg:block">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-espresso/8">
          <div className="h-full bg-rose transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
        <div className="mx-auto grid h-full max-w-[1800px] grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] items-center gap-6 px-5 xl:px-7">
          {/* Now playing */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onExpand}
              className="group relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-[5px] border border-espresso/20"
              aria-label="Open full player"
            >
              <CoverArt theme={album?.theme ?? artist!.theme} title={current.title} seed={current.id} />
              <span className="absolute inset-0 flex items-center justify-center bg-espresso/65 opacity-0 transition-opacity group-hover:opacity-100">
                <ChevronUp className="h-4 w-4 text-paper" />
              </span>
            </button>
            <div className="min-w-0">
              <Link
                href={`/albums/${current.albumId}`}
                className="block truncate text-[12.5px] font-bold leading-tight text-espresso transition-colors hover:text-rose"
              >
                {current.title}
              </Link>
              <Link
                href={`/artists/${current.artistId}`}
                className="mt-1 block truncate text-[10.5px] leading-tight text-espresso/45 transition-colors hover:text-espresso/80"
              >
                {artist?.name}
              </Link>
            </div>
            <button
              type="button"
              onClick={() => toggleLike(current.id)}
              aria-label={liked ? "Remove from liked songs" : "Save to liked songs"}
              aria-pressed={liked}
              className={cn(
                "press ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px]",
                liked ? "text-rose" : "text-espresso/30 hover:text-espresso",
              )}
            >
              <Heart className="h-4 w-4" fill={liked ? "currentColor" : "none"} strokeWidth={1.8} />
            </button>
          </div>

          {/* Transport */}
          <div className="flex min-w-0 flex-col items-center gap-1">
            <div className="flex items-center gap-1">
              <IconButton label="Shuffle" size="sm" active={shuffle} onClick={toggleShuffle}>
                <Shuffle className="h-[14px] w-[14px]" />
              </IconButton>
              <IconButton label="Previous track" size="sm" onClick={prev}>
                <SkipBack className="h-[16px] w-[16px]" fill="currentColor" strokeWidth={0} />
              </IconButton>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="press mx-1.5 flex h-10 w-10 items-center justify-center rounded-[6px] border border-espresso bg-espresso text-lime shadow-press hover:bg-espresso-800"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play className="h-4 w-4 translate-x-[1.5px]" fill="currentColor" strokeWidth={0} />
                )}
              </button>
              <IconButton label="Next track" size="sm" onClick={next}>
                <SkipForward className="h-[16px] w-[16px]" fill="currentColor" strokeWidth={0} />
              </IconButton>
              <IconButton
                label={repeat === "one" ? "Repeat one" : repeat === "all" ? "Repeat queue" : "Repeat off"}
                size="sm"
                active={repeat !== "off"}
                onClick={cycleRepeat}
              >
                {repeat === "one" ? (
                  <Repeat1 className="h-[14px] w-[14px]" />
                ) : (
                  <Repeat className="h-[14px] w-[14px]" />
                )}
              </IconButton>
            </div>

            <div className="flex w-full max-w-[520px] items-center gap-2.5">
              <span className="w-9 shrink-0 text-right text-[10px] tabular-nums text-espresso/40">
                {formatTime(progress)}
              </span>
              <SeekSlider value={progress} max={duration} onSeek={seek} className="flex-1" />
              <span className="w-9 shrink-0 text-[10px] tabular-nums text-espresso/40">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Extras */}
          <div className="flex min-w-0 items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setQueueOpen(!queueOpen)}
              aria-label="Toggle queue"
              aria-pressed={queueOpen}
              className={cn(
                "press flex h-8 items-center gap-1.5 rounded-[5px] border px-2.5 text-[10.5px] font-bold uppercase tracking-[0.06em]",
                queueOpen
                  ? "border-espresso bg-lime text-espresso"
                  : "border-espresso/15 text-espresso/50 hover:border-espresso/40 hover:text-espresso",
              )}
            >
              <ListMusic className="h-3.5 w-3.5" />
              <span className="hidden xl:block">Queue</span>
              <span className="rounded-[2px] bg-espresso/10 px-1 py-0.5 text-[9px] tabular-nums text-espresso/60">
                {queue.length}
              </span>
            </button>

            <div className="group flex items-center gap-1 pl-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                className="flex h-8 w-7 items-center justify-center rounded-[4px] text-espresso/45 transition-colors hover:text-espresso"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : volume < 0.5 ? (
                  <Volume1 className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <VolumeSlider
                value={muted ? 0 : volume}
                onChange={setVolume}
                className="w-[84px] opacity-70 transition-opacity duration-300 group-hover:opacity-100"
              />
            </div>

            <IconButton label="Expand player" size="sm" onClick={onExpand} className="ml-1">
              <Maximize2 className="h-[14px] w-[14px]" />
            </IconButton>
          </div>
        </div>
      </div>
    </>
  );
}
