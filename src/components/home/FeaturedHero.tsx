"use client";

import Link from "next/link";
import { ArrowUpRight, Headphones, Pause, Play } from "lucide-react";
import { CoverArt, Vinyl } from "@/components/art/CoverArt";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { Button, buttonStyles } from "@/components/ui/primitives";
import {
  albumTracks,
  featuredAlbum,
  getAlbum,
  getArtist,
  totalRuntime,
} from "@/lib/data";
import { pluralize } from "@/lib/utils";

export function FeaturedHero() {
  const album = featuredAlbum;
  const artist = getArtist(album.artistId)!;
  const tracks = albumTracks(album.id);
  const { current, isPlaying, playCollection, togglePlay } = usePlayer();
  const isThisPlaying = Boolean(current && tracks.some((t) => t.id === current.id) && isPlaying);
  const isThisCurrent = Boolean(current && tracks.some((t) => t.id === current.id));
  const backOne = getAlbum("coconut-radio")!;
  const backTwo = getAlbum("satellite-lover")!;

  return (
    <section
      className="on-dark relative overflow-hidden rounded-hero border border-cream/[0.09]"
      style={{
        background: `radial-gradient(120% 130% at 88% -5%, ${album.theme.a}33 0%, transparent 52%), radial-gradient(80% 90% at -5% 105%, ${album.theme.b}22 0%, transparent 55%), linear-gradient(112deg, #221126 0%, #171426 56%, #151222 100%)`,
      }}
    >
      <div className="pointer-events-none absolute inset-0 grain opacity-[0.14] mix-blend-overlay" />
      <div className="pointer-events-none absolute -right-24 top-0 hidden h-[520px] w-[520px] rounded-full border border-cream/[0.04] lg:block" />
      <div className="pointer-events-none absolute -right-10 top-16 hidden h-[360px] w-[360px] rounded-full border border-cream/[0.05] lg:block" />

      <div className="relative grid items-center gap-8 p-5 pb-6 sm:p-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:p-11 lg:pb-9 xl:p-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.18em] text-gold">
              <span className="h-1 w-1 rounded-full bg-gold" />
              Featured drop
            </span>
            <span className="text-[12px] uppercase tracking-[0.16em] text-secondary">
              Week 32 · 2026
            </span>
          </div>

          <h2 className="mt-4 font-display text-[clamp(46px,7vw,86px)] font-bold leading-[0.9] tracking-tightest">
            <span className="block text-cream">Lagos</span>
            <span className="block bg-gradient-to-r from-gold via-[#FFD98F] to-coral bg-clip-text text-transparent">
              Afterglow.
            </span>
          </h2>

          <p className="mt-5 max-w-[430px] text-[13.5px] leading-relaxed text-secondary sm:text-sm">
            The last hour of daylight, stretched into six songs.{" "}
            <Link
              href={`/artists/${artist.id}`}
              className="font-medium text-cream/85 underline decoration-cream/20 underline-offset-4 transition-colors hover:text-gold hover:decoration-gold/50"
            >
              {artist.name}
            </Link>{" "}
            turns Lagos traffic, warm beer and a borrowed guitar into the record everyone is
            passing around.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Button
              variant="cream"
              size="lg"
              onClick={() => {
                if (isThisCurrent) {
                  togglePlay();
                  return;
                }
                playCollection(tracks);
              }}
              className="group"
            >
              {isThisPlaying ? (
                <Pause className="h-4 w-4" fill="currentColor" strokeWidth={0} />
              ) : (
                <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
              )}
              {isThisPlaying ? "Pause the EP" : "Play the EP"}
            </Button>
            <Link
              href={`/albums/${album.id}`}
              className={buttonStyles({ variant: "outlineLight", size: "lg" })}
            >
              Open the sleeve
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-secondary">
            <span className="flex items-center gap-1.5">
              <Headphones className="h-3.5 w-3.5 text-secondary" />
              1,284 in the room
            </span>
            <span className="h-3 w-px bg-cream/15" aria-hidden="true" />
            <span>{album.kind} · 2026</span>
            <span className="h-3 w-px bg-cream/15" aria-hidden="true" />
            <span>{pluralize(tracks.length, "track")} · {totalRuntime(tracks)}</span>
            <span className="h-3 w-px bg-cream/15" aria-hidden="true" />
            <span>{artist.genres[0]}</span>
          </div>
        </div>

        {/* sleeve composition */}
        <div className="relative mx-auto w-full max-w-[440px] pb-6 pt-4 lg:max-w-none lg:pb-2">
          <div
            className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px]"
            style={{ backgroundColor: `${album.theme.a}30` }}
            aria-hidden="true"
          />

          <div className="absolute left-0 top-[22%] hidden w-[40%] -rotate-[8deg] overflow-hidden rounded-2xl shadow-soft sm:block">
            <div className="aspect-square opacity-90">
              <CoverArt theme={backOne.theme} title={backOne.title} seed={backOne.id} />
            </div>
            <div className="absolute inset-0 ring-1 ring-inset ring-cream/10" />
          </div>

          <div className="absolute right-0 top-[10%] hidden w-[34%] rotate-[7deg] overflow-hidden rounded-2xl shadow-soft md:block">
            <div className="aspect-square opacity-85">
              <CoverArt theme={backTwo.theme} title={backTwo.title} seed={backTwo.id} />
            </div>
            <div className="absolute inset-0 ring-1 ring-inset ring-cream/10" />
          </div>

          <div className="group relative z-10 ml-auto mt-6 w-[80%] -rotate-[2deg] overflow-hidden rounded-[24px] shadow-sleeve transition-transform duration-700 ease-out hover:rotate-0 sm:mt-10 sm:w-[76%]">
            <div className="aspect-square">
              <CoverArt theme={album.theme} title={album.title} seed={album.id} />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/45 via-transparent to-transparent opacity-70" />
            <button
              type="button"
              onClick={() =>
                isThisCurrent ? togglePlay() : playCollection(tracks)
              }
              aria-label={isThisPlaying ? "Pause Lagos Afterglow" : "Play Lagos Afterglow"}
              className="absolute inset-0 flex items-center justify-center bg-ink-950/0 transition-colors duration-300 hover:bg-ink-950/25"
            >
              <span className="flex h-14 w-14 scale-90 items-center justify-center rounded-full bg-cream/95 text-ink-950 opacity-0 shadow-lift transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                {isThisPlaying ? (
                  <Pause className="h-5 w-5" fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play className="h-5 w-5 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
                )}
              </span>
            </button>
            <div className="absolute left-4 top-4 rounded-full border border-cream/20 bg-ink-950/45 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-cream/75 backdrop-blur-md">
              HC—0041
            </div>
          </div>

          <Vinyl
            theme={album.theme}
            className="absolute -bottom-2 right-[-4%] z-0 w-[36%] opacity-95"
          />

          <div className="absolute -bottom-1 left-1 z-20 flex items-center gap-2 rounded-full border border-cream/15 bg-ink-950/70 py-1.5 pl-1.5 pr-3.5 shadow-lift backdrop-blur-xl">
            <span className="flex -space-x-1.5">
              {["#FFC857", "#FF6B9D", "#35D6C5"].map((tone, index) => (
                <span
                  key={tone}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-ink-950 text-[12px] font-bold text-ink-950"
                  style={{
                    background: `linear-gradient(140deg, ${tone}, #FFF9F0)`,
                    zIndex: 3 - index,
                  }}
                >
                  {["A", "T", "M"][index]}
                </span>
              ))}
            </span>
            <span className="text-[12px] font-medium text-cream/65">Listening together</span>
          </div>
        </div>
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-cream/[0.08] px-5 py-3.5 sm:px-8 lg:px-11">
        <div className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.18em] text-secondary">
          <span className="h-1 w-1 rounded-full bg-lime" />
          Recorded in Lagos · mixed in London
        </div>
        <Link
          href={`/artists/${artist.id}`}
          className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary transition-colors hover:text-gold"
        >
          {artist.name}
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
