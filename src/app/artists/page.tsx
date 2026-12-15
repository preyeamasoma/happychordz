import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Headphones, MapPin, Mic2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { FollowButton } from "@/components/ui/FollowButton";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { CoverArt } from "@/components/art/CoverArt";
import {
  albums,
  artistAlbums,
  artistTopTracks,
  artists,
  formatCount,
  getArtist,
  popularArtists,
} from "@/lib/data";
import { pluralize } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Artists",
  description: "Meet the singers, producers and quiet experimentalists shaping the Happychordz catalogue.",
};

const roster = [...artists].sort((a, b) => a.name.localeCompare(b.name));

export default function ArtistsPage() {
  const cover = getArtist("ayo")!;
  const coverTracks = artistTopTracks(cover.id, 6);
  const coverAlbums = artistAlbums(cover.id);
  const onesToWatch = artists.filter((artist) => ["ovur", "ryn", "sable", "luna"].includes(artist.id));

  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow="Artists"
        title={
          <>
            The people
            <br />
            <span className="text-gradient">behind the sound.</span>
          </>
        }
        description="Singers, producers, horn sections and bedroom experimentalists. Every sleeve here is drawn from their own sound."
        accent="#35D6C5"
        aside={
          <div className="flex items-center gap-2 rounded-full border border-cream/10 bg-cream/[0.03] px-4 py-2 text-[12px] text-secondary">
            <Mic2 className="h-3.5 w-3.5 text-aqua" />
            {pluralize(artists.length, "artist")} · {pluralize(albums.length, "release")}
          </div>
        }
      />

      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10"
        style={{
          background:
            "radial-gradient(85% 130% at 92% 0%, rgba(255,200,87,0.2), transparent 55%), radial-gradient(70% 100% at 0% 110%, rgba(255,107,107,0.13), transparent 55%), #211320",
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.13] mix-blend-overlay" />
        <div className="relative grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[1.15fr_0.85fr] lg:p-11">
          <div>
            <p className="eyebrow flex items-center gap-2 text-gold">
              <span className="h-1 w-1 rounded-full bg-gold" />
              Cover story · Issue 08
            </p>
            <h2 className="mt-3 font-display text-[clamp(40px,5.8vw,70px)] font-bold leading-[0.9] tracking-tightest text-cream">
              {cover.name}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-[12px] text-secondary">
              {cover.origin}
              <span className="h-1 w-1 rounded-full bg-cream/20" />
              {cover.genres.join(" / ")}
            </p>
            <p className="mt-4 max-w-[480px] text-[13.5px] leading-relaxed text-secondary">
              {cover.bio}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-secondary">
              <span className="flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5 text-secondary" />
                {formatCount(cover.monthlyListeners)} monthly listeners
              </span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{formatCount(cover.followers)} followers</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{pluralize(coverAlbums.length, "release")}</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <PlayCollectionButton
                tracks={coverTracks}
                label="Play Ayo Kéyé"
                playingLabel="Pause Ayo Kéyé"
                variant="cream"
                size="lg"
              />
              <FollowButton artistId={cover.id} variant="cream" />
              <Link
                href={`/artists/${cover.id}`}
                className="group inline-flex items-center gap-1.5 px-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
              >
                Full profile
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[330px]">
            <div
              className="absolute inset-6 rounded-full opacity-40 blur-[60px]"
              style={{ background: cover.accent }}
              aria-hidden="true"
            />
            <div className="relative aspect-square overflow-hidden rounded-[28px] rotate-2 shadow-sleeve transition-transform duration-700 hover:rotate-0">
              <CoverArt theme={cover.theme} title={cover.name} seed={cover.id} portrait />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/55 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-cream/75">
                  {cover.verified ? <BadgeCheck className="h-3.5 w-3.5 text-aqua" /> : null}
                  {cover.handle}
                </span>
                <span className="rounded-full border border-cream/20 bg-ink-950/45 px-2 py-1 text-[12px] uppercase tracking-[0.16em] text-secondary backdrop-blur-md">
                  HC—08
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Roster"
          title="The full bench"
          description="Every artist in the catalogue, alphabetically."
          accent="#35D6C5"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {roster.map((artist) => (
            <div key={artist.id} className="flex flex-col items-center">
              <ArtistCard artist={artist} align="center" />
              <FollowButton artistId={artist.id} size="sm" className="mt-3" />
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <SectionHeader
            eyebrow="Ones to watch"
            title="Before the rest of the room"
            description="Smaller numbers, serious records. Follow them now."
            accent="#C4F36B"
          />
          <div className="space-y-2">
            {onesToWatch.map((artist, index) => (
              <Link
                key={artist.id}
                href={`/artists/${artist.id}`}
                className="group flex items-center gap-4 rounded-2xl border border-cream/[0.07] bg-cream/[0.02] p-3 transition-colors hover:border-cream/20 hover:bg-cream/[0.045]"
              >
                <span className="w-5 shrink-0 font-display text-sm tabular-nums text-secondary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-cream/10">
                  <CoverArt theme={artist.theme} title={artist.name} seed={artist.id} portrait />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-semibold text-cream">
                    <span className="min-w-0 truncate">{artist.name}</span>
                    {artist.verified ? (
                      <BadgeCheck className="h-3 w-3 shrink-0 text-aqua" />
                    ) : null}
                  </p>
                  <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[12px] text-secondary">
                    <MapPin className="h-2.5 w-2.5 shrink-0" />
                    <span className="min-w-0 truncate">
                      {artist.origin} · {artist.genres[0]}
                    </span>
                  </p>
                </div>
                <span className="hidden text-[12px] tabular-nums text-secondary sm:block">
                  {formatCount(artist.monthlyListeners)}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-secondary transition-colors group-hover:text-leaf" />
              </Link>
            ))}
          </div>
        </div>

        <div>
          <SectionHeader
            eyebrow="Most followed"
            title="The big rooms"
            accent="#FFC857"
          />
          <div className="grid grid-cols-2 gap-x-3 gap-y-7">
            {popularArtists.slice(0, 4).map((artist) => (
              <ArtistCard key={artist.id} artist={artist} align="center" />
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-hero border border-cream/10 bg-ink-950/50 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="eyebrow text-secondary">Hear them live</p>
          <p className="mt-1.5 font-display text-xl font-semibold tracking-[-0.03em] text-cream">
            Artists host listening rooms here.
          </p>
        </div>
        <Link
          href="/social"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-cream/15 px-4 text-sm font-medium text-cream/70 transition-colors hover:border-cream/30 hover:text-cream"
        >
          Browse vibe rooms
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
