import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Headphones,
  MapPin,
  Radio,
  TrendingUp,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { AlbumCard } from "@/components/cards/AlbumCard";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { TrackList } from "@/components/cards/TrackRow";
import { FollowButton } from "@/components/ui/FollowButton";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ShareButton } from "@/components/ui/ShareButton";
import {
  artistAlbums,
  artistTracks,
  artists,
  formatCount,
  genreForTag,
  getArtist,
  relatedArtists,
  rooms,
} from "@/lib/data";
import { pluralize } from "@/lib/utils";

export async function generateStaticParams() {
  return artists.map((artist) => ({ id: artist.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const artist = getArtist(id);
  if (!artist) return { title: "Artist not found" };
  return {
    title: artist.name,
    description: artist.tagline,
  };
}

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const artist = getArtist(id);
  if (!artist) notFound();

  const allTracks = [...artistTracks(artist.id)].sort((a, b) => b.plays - a.plays);
  const top = allTracks.slice(0, 5);
  const releases = artistAlbums(artist.id);
  const related = relatedArtists(artist.id, 4);
  const hostedRoom = rooms.find((room) => room.hostId === artist.id);
  const scene = genreForTag(allTracks[0]?.genre ?? artist.genres[0]);

  return (
    <div>
      <Link
        href="/artists"
        className="mb-7 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary transition-colors hover:text-cream"
      >
        <ArrowLeft className="h-3 w-3" />
        All artists
      </Link>

      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10"
        style={{
          background: `radial-gradient(90% 130% at 88% -10%, ${artist.accent}2e 0%, transparent 55%), radial-gradient(70% 100% at 0% 110%, ${artist.theme.a}18 0%, transparent 55%), #141122`,
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.12] mix-blend-overlay" />
        <div className="relative flex flex-col items-center gap-8 p-6 text-center sm:p-9 md:flex-row md:items-end md:text-left lg:p-11">
          <div className="relative shrink-0">
            <div
              className="absolute inset-3 rounded-full opacity-50 blur-[50px]"
              style={{ background: artist.accent }}
              aria-hidden="true"
            />
            <div className="relative h-[170px] w-[170px] overflow-hidden rounded-full p-[6px] sm:h-[210px] sm:w-[210px]">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(from 130deg, ${artist.accent}, transparent 35%, ${artist.theme.b} 70%, transparent)`,
                }}
                aria-hidden="true"
              />
              <div className="relative h-full w-full overflow-hidden rounded-full ring-1 ring-cream/15">
                <CoverArt theme={artist.theme} title={artist.name} seed={artist.id} portrait />
              </div>
            </div>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-cream/20 bg-ink-950/80 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-cream/65 backdrop-blur-md">
              {formatCount(artist.monthlyListeners)} listeners
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="flex items-center justify-center gap-1.5 text-[12px] uppercase tracking-[0.2em] text-secondary md:justify-start">
              <MapPin className="h-3 w-3" />
              {artist.origin}
            </p>
            <h1 className="mt-2 flex flex-wrap items-center justify-center gap-2 font-display text-[clamp(40px,6.5vw,78px)] font-bold leading-[0.9] tracking-tightest text-cream md:justify-start">
              {artist.name}
              {artist.verified ? (
                <BadgeCheck className="h-7 w-7 text-aqua sm:h-8 sm:w-8" strokeWidth={2.2} />
              ) : null}
            </h1>
            <p className="mt-2 text-[12px] text-secondary">@{artist.handle}</p>
            <p className="mt-4 max-w-[520px] text-[13.5px] leading-relaxed text-secondary">
              {artist.tagline}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 md:justify-start">
              {artist.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-cream/12 bg-cream/[0.03] px-2.5 py-1 text-[12px] text-secondary"
                >
                  {genre}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              <PlayCollectionButton
                tracks={allTracks}
                label="Play top tracks"
                playingLabel="Pause"
                variant="cream"
                size="lg"
              />
              <FollowButton artistId={artist.id} size="lg" variant="cream" />
              {hostedRoom ? (
                <Link
                  href={`/social/${hostedRoom.id}`}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-coral/30 bg-coral/10 px-4 text-sm font-medium text-coral transition-colors hover:bg-coral/20"
                >
                  <Radio className="h-4 w-4" />
                  Live room
                </Link>
              ) : null}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-secondary md:justify-start">
              <span className="flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5 text-secondary" />
                {formatCount(artist.monthlyListeners)} monthly
              </span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{formatCount(artist.followers)} followers</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{pluralize(allTracks.length, "track")}</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{pluralize(releases.length, "release")}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-9 grid gap-9 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="min-w-0">
          <SectionHeader
            eyebrow="Popular"
            title={`What people play by ${artist.name.split(" ")[0]}`}
            accent={artist.accent}
            href={scene ? `/explore?genre=${scene.slug}` : "/explore"}
            actionLabel="Find the scene"
          />
          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
            <TrackList list={top} header={false} showAlbum />
          </div>

          {allTracks.length > top.length ? (
            <div className="mt-8">
              <SectionHeader
                eyebrow="Deep cuts"
                title="The rest of the catalogue"
                accent={artist.theme.b}
              />
              <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
                <TrackList list={allTracks.slice(5)} header={false} showAlbum />
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-4">
          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              The story
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-secondary">{artist.bio}</p>
          </div>

          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              At a glance
            </p>
            <dl className="mt-2 space-y-1.5 text-[12px]">
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Based in</dt>
                <dd className="text-right text-cream/65">{artist.origin}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">First sound</dt>
                <dd className="text-right text-cream/65">{artist.genres[0]}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Verified</dt>
                <dd className="text-right text-cream/65">{artist.verified ? "Yes" : "Independent"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Sleeves</dt>
                <dd className="text-right text-cream/65">Generative</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-panel border border-lime/20 bg-lime/[0.06] p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-leaf">
              <TrendingUp className="h-3 w-3" />
              Rising
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-secondary">
              {artist.name.split(" ")[0]} is up{" "}
              <span className="font-semibold text-cream">
                {(artist.monthlyListeners % 37) + 12}%
              </span>{" "}
              in listeners this month. You are early.
            </p>
          </div>
        </aside>
      </div>

      {releases.length ? (
        <section className="mt-12">
          <SectionHeader
            eyebrow="Discography"
            title="Records, sleeves and all"
            accent={artist.accent}
          />
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {releases.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-12">
        <SectionHeader
          eyebrow="In the same orbit"
          title="You might also follow"
          accent={artist.theme.b}
          href="/artists"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-4 lg:grid-cols-6">
          {related.map((item) => (
            <ArtistCard key={item.id} artist={item} align="center" />
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-col items-start justify-between gap-3 rounded-2xl border border-cream/[0.07] bg-cream/[0.02] px-4 py-3 sm:flex-row sm:items-center">
        <p className="text-[12px] text-secondary">
          All artwork is generated from {artist.name.split(" ")[0]}&apos;s sound signature.
        </p>
        <ShareButton path={`/artists/${artist.id}`} label="Share profile" />
      </div>
    </div>
  );
}
