"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ChevronDown,
  ListPlus,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { CoverArt, Vinyl } from "@/components/art/CoverArt";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { LikeButton } from "@/components/ui/LikeButton";
import { Equalizer, IconButton } from "@/components/ui/primitives";
import { SeekSlider } from "@/components/player/Slider";
import { formatTime, getAlbum, getArtist, getTrack } from "@/lib/data";
import { cn } from "@/lib/utils";

export function NowPlayingOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    current,
    queue,
    index,
    isPlaying,
    progress,
    duration,
    shuffle,
    repeat,
    togglePlay,
    next,
    prev,
    seek,
    toggleShuffle,
    cycleRepeat,
    addToQueue,
    jumpTo,
  } = usePlayer();
  const { pushToast } = useToast();

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const artist = current ? getArtist(current.artistId) : null;
  const album = current ? getAlbum(current.albumId) : null;
  const upNext = queue.slice(index + 1, index + 7);

  return (
    <>
      {open && current ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Now playing"
          className="fixed inset-0 z-[100] animate-rise overflow-y-auto bg-paper"
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 scale-125 opacity-30 blur-[90px]">
              <CoverArt
                theme={album?.theme ?? artist!.theme}
                title={current.title}
                seed={current.id}
              />
            </div>
            <div className="absolute inset-0 bg-paper/85" />
            <div className="absolute inset-0 bg-gradient-to-b from-paper/40 via-paper/80 to-paper" />
            <div className="grain absolute inset-0 opacity-[0.1] mix-blend-multiply" />
          </div>

          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-espresso/12 bg-paper/85 px-4 py-3 backdrop-blur-sm sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="press flex h-10 items-center gap-2 rounded-[5px] px-2 text-espresso/60 hover:text-espresso"
              aria-label="Close player"
            >
              <ChevronDown className="h-5 w-5" />
              <span className="hidden text-[9px] font-extrabold uppercase tracking-[0.18em] sm:block">
                Close
              </span>
            </button>
            <div className="text-center">
              <p className="eyebrow text-[8.5px] text-espresso/35">Now playing</p>
              <p className="mt-0.5 max-w-[220px] truncate text-[11px] text-espresso/60">
                {album?.title}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <LikeButton
                trackId={current.id}
                title={`${current.title} · ${artist?.name}`}
                size="md"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="press flex h-10 w-10 items-center justify-center rounded-[5px] text-espresso/50 hover:bg-espresso/[0.06] hover:text-espresso"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-16 lg:pb-20 lg:pt-10">
            <div className="flex min-w-0 flex-col items-center lg:items-start">
              <div className="relative w-full max-w-[min(76vw,380px)] lg:max-w-[420px]">
                <Vinyl
                  theme={album?.theme ?? artist!.theme}
                  className="absolute -right-10 top-4 hidden w-[58%] opacity-90 lg:block"
                />
                <div className="relative aspect-square animate-rise overflow-hidden rounded-[6px] border border-espresso/25 sleeve-shadow">
                  <CoverArt
                    theme={album?.theme ?? artist!.theme}
                    title={current.title}
                    seed={current.id}
                    meta
                  />
                </div>
              </div>

              <div className="mt-7 w-full max-w-[480px] text-center lg:text-left">
                <p className="eyebrow text-leaf">Now playing</p>
                <h1 className="mt-2.5 text-[30px] font-extrabold leading-[1.02] tracking-[-0.04em] text-espresso sm:text-[42px]">
                  {current.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] lg:justify-start">
                  <Link
                    href={`/artists/${current.artistId}`}
                    onClick={onClose}
                    className="font-bold text-espresso/80 transition-colors hover:text-rose"
                  >
                    {artist?.name}
                  </Link>
                  <span className="text-espresso/20">·</span>
                  <Link
                    href={`/albums/${current.albumId}`}
                    onClick={onClose}
                    className="text-espresso/50 transition-colors hover:text-espresso/85"
                  >
                    {album?.title}
                  </Link>
                  <span className="text-espresso/20">·</span>
                  <span className="tabular-nums text-espresso/40">{current.year}</span>
                </div>
              </div>

              <div className="mt-7 w-full max-w-[480px]">
                <SeekSlider value={progress} max={duration} onSeek={seek} />
                <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums text-espresso/45">
                  <span>{formatTime(progress)}</span>
                  <span>{formatTime(duration)}</span>
                </div>

                <div className="mt-4 flex items-center justify-center gap-3 lg:justify-start">
                  <IconButton
                    label="Shuffle"
                    size="md"
                    active={shuffle}
                    onClick={toggleShuffle}
                  >
                    <Shuffle className="h-[17px] w-[17px]" />
                  </IconButton>
                  <IconButton label="Previous" size="md" onClick={prev}>
                    <SkipBack className="h-5 w-5" fill="currentColor" strokeWidth={0} />
                  </IconButton>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className="press flex h-16 w-16 items-center justify-center rounded-[8px] border border-espresso bg-espresso text-lime shadow-press hover:bg-espresso-800"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6" fill="currentColor" strokeWidth={0} />
                    ) : (
                      <Play
                        className="h-6 w-6 translate-x-[2px]"
                        fill="currentColor"
                        strokeWidth={0}
                      />
                    )}
                  </button>
                  <IconButton label="Next" size="md" onClick={next}>
                    <SkipForward className="h-5 w-5" fill="currentColor" strokeWidth={0} />
                  </IconButton>
                  <IconButton
                    label="Repeat"
                    size="md"
                    active={repeat !== "off"}
                    onClick={cycleRepeat}
                  >
                    {repeat === "one" ? (
                      <Repeat1 className="h-[17px] w-[17px]" />
                    ) : (
                      <Repeat className="h-[17px] w-[17px]" />
                    )}
                  </IconButton>
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 lg:justify-start">
                  <button
                    type="button"
                    onClick={() => {
                      addToQueue(current);
                      pushToast({
                        title: "Added to queue",
                        description: `${current.title} · ${artist?.name}`,
                        accent: "aqua",
                      });
                    }}
                    className="press inline-flex h-9 items-center gap-2 rounded-[5px] border border-espresso/20 px-3.5 text-[10.5px] font-bold text-espresso/60 hover:border-espresso/50 hover:text-espresso"
                  >
                    <ListPlus className="h-3.5 w-3.5" />
                    Queue
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/albums/${current.albumId}`;
                      void navigator.clipboard?.writeText(url).then(
                        () =>
                          pushToast({
                            title: "Link copied",
                            description: "Share this record with someone.",
                            accent: "violet",
                          }),
                        () =>
                          pushToast({ title: "Could not copy link", accent: "coral" }),
                      );
                    }}
                    className="press inline-flex h-9 items-center gap-2 rounded-[5px] border border-espresso/20 px-3.5 text-[10.5px] font-bold text-espresso/60 hover:border-espresso/50 hover:text-espresso"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </button>
                  <span className="ml-1 hidden text-[9px] font-bold uppercase tracking-[0.14em] text-espresso/30 sm:block">
                    {current.genre}
                  </span>
                </div>
              </div>
            </div>

            <aside className="min-w-0 rounded-[8px] border border-espresso/18 bg-paper p-4 shadow-[5px_5px_0_-1px_rgba(36,26,27,0.14)] lg:max-h-[70vh] lg:overflow-y-auto">
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="eyebrow text-[8.5px] text-espresso/40">Up next</p>
                <span className="text-[10px] tabular-nums text-espresso/30">
                  {queue.length} in queue
                </span>
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-3 rounded-[5px] bg-lime/60 px-2 py-2">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[4px] border border-espresso/20">
                    <CoverArt
                      theme={album?.theme ?? artist!.theme}
                      title={current.title}
                      seed={current.id}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-bold text-espresso">{current.title}</p>
                    <p className="truncate text-[10.5px] text-espresso/50">{artist?.name}</p>
                  </div>
                  <span className="pr-1 text-coral">
                    <Equalizer paused={!isPlaying} />
                  </span>
                </div>

                {upNext.map((track) => {
                  const trackArtist = getArtist(track.artistId);
                  const trackAlbum = getAlbum(track.albumId);
                  const position = queue.findIndex((item) => item.id === track.id);
                  return (
                    <button
                      key={`${track.id}-${position}`}
                      type="button"
                      onClick={() => {
                        jumpTo(position);
                        onClose();
                      }}
                      className="group flex w-full items-center gap-3 rounded-[5px] px-2 py-2 text-left transition-colors hover:bg-espresso/[0.05]"
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[4px] border border-espresso/12 opacity-80 transition-opacity group-hover:opacity-100">
                        <CoverArt
                          theme={trackAlbum?.theme ?? trackArtist!.theme}
                          title={track.title}
                          seed={track.id}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-bold text-espresso/85">
                          {track.title}
                        </p>
                        <p className="truncate text-[10.5px] text-espresso/45">
                          {trackArtist?.name}
                        </p>
                      </div>
                      <span className={cn("text-[10px] tabular-nums text-espresso/30")}>
                        {formatTime(track.durationSec)}
                      </span>
                    </button>
                  );
                })}
                {upNext.length === 0 ? (
                  <p className="px-2 py-4 text-[11px] leading-relaxed text-espresso/40">
                    Nothing queued. Add a track from any list to keep the room going.
                  </p>
                ) : null}
              </div>
            </aside>
          </div>
        </div>
      ) : null}
    </>
  );
}
