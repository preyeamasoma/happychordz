"use client";

import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { Button } from "@/components/ui/primitives";
import { usePlayer } from "@/components/providers/PlayerProvider";
import {
  getAlbum,
  getArtist,
  getPlaylist,
  playlistTracks,
} from "@/lib/data";

export function AfricaFeature() {
  const playlist = getPlaylist("midnight-lagos")!;
  const list = playlistTracks(playlist);
  const { current, isPlaying, playCollection, togglePlay } = usePlayer();
  const isThisPlaying = Boolean(current && list.some((track) => track.id === current.id) && isPlaying);
  const isThisCurrent = Boolean(current && list.some((track) => track.id === current.id));

  const covers = [
    { theme: getAlbum("lagos-afterglow")!.theme, title: "Lagos Afterglow", seed: "lagos-afterglow", rotate: "-8deg" },
    { theme: getAlbum("coconut-radio")!.theme, title: "Coconut Radio", seed: "coconut-radio", rotate: "2deg" },
    { theme: getAlbum("satellite-lover")!.theme, title: "Satellite Lover", seed: "satellite-lover", rotate: "9deg" },
  ];

  return (
    <section
      className="on-dark relative overflow-hidden rounded-hero border border-gold/15"
      style={{
        background:
          "radial-gradient(90% 120% at 100% 0%, rgba(255,200,87,0.16) 0%, transparent 55%), radial-gradient(70% 90% at 0% 100%, rgba(255,107,107,0.12) 0%, transparent 55%), linear-gradient(120deg, #24160F 0%, #171426 58%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 grain opacity-[0.13] mix-blend-overlay" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-coral/10 blur-[80px]" />

      <div className="relative grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8 lg:p-11">
        <div>
          <p className="eyebrow flex items-center gap-2 text-gold">
            <span className="h-1 w-1 rounded-full bg-gold" />
            African music discovery
          </p>
          <h2 className="mt-3.5 max-w-[460px] font-display text-[34px] font-bold leading-[0.98] tracking-tightest text-cream sm:text-[46px]">
            The new Lagos sound is a group chat.
          </h2>
          <p className="mt-4 max-w-[430px] text-[13px] leading-relaxed text-secondary">
            Alté producers, highlife horn sections and club kids are all in the same room — and
            they are sampling each other. Start here, then follow the thread.
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {["ayo", "ekla", "tunde"].map((id) => {
              const artist = getArtist(id)!;
              return (
                <Link
                  key={id}
                  href={`/artists/${id}`}
                  className="rounded-full border border-cream/12 bg-cream/[0.03] px-3 py-1.5 text-[12px] text-secondary transition-colors hover:border-gold/40 hover:text-gold"
                >
                  {artist.name}
                </Link>
              );
            })}
            <Link
              href="/explore?genre=afro-fusion"
              className="rounded-full border border-transparent px-3 py-1.5 text-[12px] text-secondary transition-colors hover:text-cream/70"
            >
              + 142 more
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Button
              variant="cream"
              onClick={() => (isThisCurrent ? togglePlay() : playCollection(list))}
            >
              {isThisPlaying ? (
                <Pause className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
              ) : (
                <Play className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
              )}
              {isThisPlaying ? "Pause the scene" : "Play the scene"}
            </Button>
            <Link
              href={`/playlists/${playlist.id}`}
              className="group inline-flex items-center gap-1.5 px-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
            >
              Midnight in Lagos
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div className="relative mx-auto h-[230px] w-full max-w-[400px] sm:h-[260px]">
          <div className="absolute inset-x-8 bottom-2 h-24 rounded-[50%] bg-ink-950/50 blur-2xl" />
          {covers.map((cover, index) => (
            <div
              key={cover.seed}
              className="absolute top-1/2 w-[46%] -translate-y-1/2 overflow-hidden rounded-2xl shadow-sleeve"
              style={{
                left: `${index * 25}%`,
                transform: `translateY(-50%) rotate(${cover.rotate})`,
                zIndex: index + 1,
              }}
            >
              <div className="aspect-square">
                <CoverArt theme={cover.theme} title={cover.title} seed={cover.seed} />
              </div>
              <div className="absolute inset-0 ring-1 ring-inset ring-cream/12" />
            </div>
          ))}
          <div className="absolute bottom-3 right-1 z-10 rounded-full border border-cream/15 bg-ink-950/75 px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary backdrop-blur-md">
            Lagos · Accra · Ibadan
          </div>
        </div>
      </div>
    </section>
  );
}
