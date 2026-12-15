import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Disc3, Headphones, Sparkles } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { AlbumCard } from "@/components/cards/AlbumCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import {
  albumTracks,
  albums,
  featuredAlbum,
  formatCount,
  genres,
  getArtist,
} from "@/lib/data";
import { pluralize } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Albums",
  description:
    "Every album, EP and mixtape in the Happychordz catalogue — pressed, filed and ready to play.",
};

const shelf = [...albums].sort(
  (a, b) => b.year - a.year || a.title.localeCompare(b.title),
);
const latest = shelf.slice(0, 5);
const longPlayers = albums.filter((album) => album.kind === "Album");
const shortForms = albums.filter((album) => album.kind !== "Album");

const featured = featuredAlbum;
const featuredArtist = getArtist(featured.artistId)!;
const featuredTracks = albumTracks(featured.id);
const featuredPlays = featuredTracks.reduce((sum, track) => sum + track.plays, 0);

const totalTracks = albums.reduce((sum, album) => sum + albumTracks(album.id).length, 0);
const totalMinutes = Math.round(
  albums.reduce(
    (sum, album) =>
      sum + albumTracks(album.id).reduce((runtime, track) => runtime + track.durationSec, 0),
    0,
  ) / 60,
);

export default function AlbumsPage() {
  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow="Albums"
        title={
          <>
            The pressings.
            <br />
            <span className="text-gradient">Filed by feeling.</span>
          </>
        }
        description="Long players, short forms and midnight mixtapes. Every sleeve is drawn from the record inside — no stock imagery, no filler."
        accent="#CB7087"
        aside={
          <div className="flex flex-wrap items-center gap-2 rounded-full border border-espresso/10 bg-espresso/[0.03] px-4 py-2 text-[12px] text-secondary">
            <Disc3 className="h-3.5 w-3.5 text-rose" />
            {pluralize(albums.length, "release")} · {pluralize(totalTracks, "track")} · {totalMinutes} min
          </div>
        }
      />

      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10"
        style={{
          background: `radial-gradient(85% 130% at 92% 0%, ${featured.theme.a}30, transparent 55%), radial-gradient(70% 100% at 0% 110%, ${featured.theme.b}1f, transparent 55%), #1C1415`,
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.13] mix-blend-overlay" />
        <div className="relative grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[1.12fr_0.88fr] lg:p-11">
          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-2 text-gold">
              <span className="h-1 w-1 rounded-full bg-gold" />
              Cover pressing · Issue 09
            </p>
            <h2 className="mt-3 font-display text-[clamp(40px,5.8vw,70px)] font-bold leading-[0.9] tracking-tightest text-cream">
              {featured.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-secondary">
              <Link
                href={`/artists/${featuredArtist.id}`}
                className="font-medium text-cream/70 underline-offset-4 transition-colors hover:text-cream hover:underline"
              >
                {featuredArtist.name}
              </Link>
              <span className="h-1 w-1 rounded-full bg-cream/20" />
              <span>
                {featured.kind} · {featured.year}
              </span>
            </div>
            <p className="mt-4 max-w-[480px] text-[13.5px] leading-relaxed text-secondary">
              {featured.blurb}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-secondary">
              <span className="flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5 text-secondary" />
                {featuredTracks.length} tracks
              </span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{formatCount(featuredPlays)} plays</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{featuredArtist.origin}</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <PlayCollectionButton
                tracks={featuredTracks}
                label={`Play ${featured.title}`}
                playingLabel={`Pause ${featured.title}`}
                variant="cream"
                size="lg"
              />
              <Link
                href={`/albums/${featured.id}`}
                className="group inline-flex items-center gap-1.5 px-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
              >
                Open the sleeve
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[330px]">
            <div
              className="absolute inset-8 rounded-full opacity-40 blur-[60px]"
              style={{ background: featured.theme.a }}
              aria-hidden="true"
            />
            <Link
              href={`/albums/${featured.id}`}
              aria-label={`${featured.title} by ${featuredArtist.name}`}
              className="group relative block aspect-square overflow-hidden rounded-[28px] rotate-2 shadow-sleeve transition-transform duration-700 hover:rotate-0"
            >
              <CoverArt theme={featured.theme} title={featured.title} seed={featured.id} />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/55 via-transparent to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-cream/20 bg-ink-950/45 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-cream/75 backdrop-blur-md">
                {featured.kind}
              </span>
              <span className="absolute inset-x-4 bottom-4 flex items-center justify-between text-[12px] font-semibold uppercase tracking-[0.16em] text-cream/75">
                <span>HC—{featured.id.slice(0, 4).toUpperCase()}</span>
                <span className="rounded-full border border-cream/20 bg-ink-950/45 px-2 py-1 text-[12px] text-secondary backdrop-blur-md">
                  {featured.year}
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Newly pressed"
          title="Out this season"
          description="The most recent records to leave the plant."
          accent="#CB7087"
          href="/explore?view=new"
          actionLabel="New releases"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-5">
          {latest.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Long players"
          title="The full-lengths"
          description="Records that ask for the whole hour, not the highlight reel."
          accent="#92745B"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
          {longPlayers.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Short forms"
          title="EPs, tapes and quick hits"
          description="Smaller pressings with no smaller ideas."
          accent="#92745B"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-5">
          {shortForms.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="By scene"
          title="Dig by genre"
          description="Every shelf is also a doorway."
          accent="#CB7087"
          href="/explore?view=genres"
          actionLabel="All genres"
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {genres.slice(0, 6).map((genre) => (
            <Link
              key={genre.slug}
              href={`/explore?genre=${genre.slug}`}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-espresso/10 bg-espresso/[0.02] p-4 transition-colors hover:border-espresso/25 hover:bg-espresso/[0.05]"
            >
              <div className="min-w-0">
                <p className="font-display text-[17px] font-semibold tracking-[-0.02em] text-espresso">
                  {genre.name}
                </p>
                <p className="mt-1 truncate text-[12px] text-secondary">{genre.blurb}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2 text-[12px] tabular-nums text-secondary">
                {genre.count}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-hero border border-espresso/10 bg-espresso/[0.03] p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="eyebrow text-secondary">Looking for a sequence?</p>
          <p className="mt-1.5 font-display text-xl font-semibold tracking-[-0.03em] text-espresso">
            MoodMatch scores the catalogue around a feeling.
          </p>
        </div>
        <Link
          href="/moodmatch"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-espresso/15 px-4 text-sm font-medium text-espresso/70 transition-colors hover:border-espresso/30 hover:text-espresso"
        >
          <Sparkles className="h-3.5 w-3.5 text-rose" />
          Build a mood
        </Link>
      </section>
    </div>
  );
}
