"use client";

import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { Equalizer } from "@/components/ui/primitives";
import {
  artistTracks,
  getArtist,
  formatCount,
} from "@/lib/data";

export function RadarCard() {
  const ovur = getArtist("ovur")!;
  // One artist, one set list: the card copy, the visible tracks and the
  // "Play set" button all come from OVUR's own catalogue.
  const radarList = artistTracks("ovur").slice(0, 3);
  const topTracks = radarList;
  const { playCollection, current, isPlaying } = usePlayer();
  const isRadarPlaying =
    Boolean(current) && radarList.some((track) => track.id === current?.id) && isPlaying;

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-panel border border-lime/20 bg-ink-950 p-5 sm:p-6">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(196,243,107,0.22) 1px, transparent 0)",
          backgroundSize: "20px 20px",
          maskImage: "radial-gradient(80% 70% at 80% 10%, black, transparent)",
          WebkitMaskImage: "radial-gradient(80% 70% at 80% 10%, black, transparent)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-[60px]"
        style={{ backgroundColor: "rgba(196,243,107,0.14)" }}
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between">
        <div>
          <p className="eyebrow flex items-center gap-2 text-leaf">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-lime" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
            </span>
            Underground radar
          </p>
          <p className="mt-1.5 text-[12px] text-secondary">Nairobi · week 32</p>
        </div>
        <span className="rounded-full border border-lime/25 bg-lime/10 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-leaf">
          Rising
        </span>
      </div>

      <div className="relative mt-6 flex items-center gap-4">
        <div className="relative shrink-0">
          <div className="absolute -inset-1.5 rounded-full border border-lime/25" aria-hidden="true" />
          <div className="absolute -inset-1.5 animate-spin-slow rounded-full" aria-hidden="true">
            <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-lime shadow-[0_0_10px_rgba(196,243,107,0.9)]" />
          </div>
          <div className="h-[76px] w-[76px] overflow-hidden rounded-full">
            <CoverArt theme={ovur.theme} title={ovur.name} seed={ovur.id} portrait />
          </div>
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-xl font-semibold tracking-[-0.03em] text-cream">
            {ovur.name}
          </h3>
          <p className="mt-1 text-[12px] leading-snug text-secondary">
            {ovur.tagline}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-leaf">
            <Equalizer paused={!isRadarPlaying} className="scale-90" />
            312 listening now
          </p>
        </div>
      </div>

      <div className="relative mt-6 space-y-px">
        {radarList.map((track, index) => {
          const artist = getArtist(track.artistId);
          return (
            <Link
              key={track.id}
              href={`/artists/${track.artistId}`}
              className="group flex items-center gap-3 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-cream/[0.04]"
            >
              <span className="w-4 text-[12px] tabular-nums text-secondary">
                {(index + 1).toString().padStart(2, "0")}
              </span>
              <span className="h-8 w-8 shrink-0 overflow-hidden rounded-md">
                <CoverArt
                  theme={artist!.theme}
                  title={track.title}
                  seed={track.id}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium text-cream/85">
                  {track.title}
                </span>
                <span className="block truncate text-[12px] text-secondary">
                  {artist?.name} · {formatCount(track.plays)} plays
                </span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-secondary transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-leaf" />
            </Link>
          );
        })}
      </div>

      <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-cream/[0.07] pt-4">
        <Link
          href={`/artists/${ovur.id}`}
          className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary transition-colors hover:text-leaf"
        >
          Enter the radar
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
        <button
          type="button"
          onClick={() => playCollection(topTracks)}
          className="press flex h-10 items-center gap-1.5 rounded-full border border-espresso bg-lime px-4 text-[12px] font-bold text-espresso shadow-stamp transition-colors hover:bg-[#e0f29b]"
        >
          <Play className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
          Play set
        </button>
      </div>
    </div>
  );
}
