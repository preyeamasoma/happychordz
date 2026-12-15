import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Disc3,
  Headphones,
  Sparkles,
} from "lucide-react";
import { CoverArt, Vinyl } from "@/components/art/CoverArt";
import { AlbumCard } from "@/components/cards/AlbumCard";
import { TrackList } from "@/components/cards/TrackRow";
import { FollowButton } from "@/components/ui/FollowButton";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ShareButton } from "@/components/ui/ShareButton";
import {
  albumTracks,
  albums,
  artistAlbums,
  formatCount,
  getAlbum,
  getArtist,
  totalRuntime,
} from "@/lib/data";

export function generateStaticParams() {
  return albums.map((album) => ({ id: album.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const album = getAlbum(id);
  if (!album) return { title: "Album not found" };
  return {
    title: `${album.title} — ${getArtist(album.artistId)?.name ?? "Happychordz"}`,
    description: album.blurb,
  };
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const album = getAlbum(id);
  if (!album) notFound();

  const artist = getArtist(album.artistId)!;
  const list = albumTracks(album.id);
  const plays = list.reduce((sum, track) => sum + track.plays, 0);
  const more = artistAlbums(album.artistId).filter((item) => item.id !== album.id);
  const related = albums
    .filter((item) => item.id !== album.id && item.artistId !== album.artistId)
    .filter((item) => item.year === album.year || item.kind === album.kind)
    .slice(0, 4);

  return (
    <div>
      <Link
        href="/explore?view=new"
        className="mb-7 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary transition-colors hover:text-cream"
      >
        <ArrowLeft className="h-3 w-3" />
        All releases
      </Link>

      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10 p-5 sm:p-8 lg:p-10"
        style={{
          background: `radial-gradient(90% 130% at 95% 0%, ${album.theme.a}2c 0%, transparent 55%), radial-gradient(80% 100% at 0% 110%, ${album.theme.b}1b 0%, transparent 55%), #141122`,
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.13] mix-blend-overlay" />
        <div className="relative grid items-center gap-8 md:grid-cols-[250px_1fr] lg:grid-cols-[320px_1fr] lg:gap-12">
          <div className="relative mx-auto w-full max-w-[300px] md:mx-0 lg:max-w-[340px]">
            <div
              className="absolute inset-10 rounded-full opacity-30 blur-[55px]"
              style={{ background: album.theme.a }}
              aria-hidden="true"
            />
            <Vinyl
              theme={album.theme}
              className="absolute right-[-22%] top-1/2 z-0 w-[52%] -translate-y-1/2 opacity-90"
            />
            <div className="group relative z-10 overflow-hidden rounded-[24px] shadow-sleeve transition-transform duration-700 hover:rotate-0">
              <div className="aspect-square">
                <CoverArt theme={album.theme} title={album.title} seed={album.id} />
              </div>
              <div className="absolute inset-0 ring-1 ring-inset ring-cream/10" />
              <span className="absolute left-4 top-4 rounded-full border border-cream/20 bg-ink-950/45 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-cream/75 backdrop-blur-md">
                {album.kind}
              </span>
              <span className="absolute bottom-4 right-4 rounded-full border border-cream/20 bg-ink-950/45 px-2 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-secondary backdrop-blur-md">
                HC—{album.id.slice(0, 4).toUpperCase()}
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="eyebrow flex items-center gap-2 text-secondary">
              <Disc3 className="h-3.5 w-3.5" />
              {album.kind} · {album.year}
            </p>
            <h1 className="mt-3 font-display text-[clamp(38px,6vw,76px)] font-bold leading-[0.9] tracking-tightest text-cream">
              {album.title}
            </h1>
            <Link
              href={`/artists/${artist.id}`}
              className="mt-3 inline-flex items-center gap-2 text-[13px] text-secondary transition-colors hover:text-cream"
            >
              <span className="h-6 w-6 overflow-hidden rounded-full ring-1 ring-cream/20" aria-hidden="true">
                <CoverArt theme={artist.theme} title={artist.name} seed={artist.id} portrait />
              </span>
              {artist.name}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <p className="mt-4 max-w-[540px] text-[13.5px] leading-relaxed text-secondary">
              {album.blurb}
            </p>
            {album.editorial ? (
              <p className="mt-3 max-w-[540px] border-l-2 border-cream/15 pl-3 text-[12.5px] italic leading-relaxed text-secondary">
                “{album.editorial}”
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-secondary">
              <span>{list.length} tracks</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{totalRuntime(list)}</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{formatCount(plays)} plays</span>
              <span className="h-3 w-px bg-cream/15" />
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {album.year}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <PlayCollectionButton
                tracks={list}
                label={`Play ${album.title}`}
                playingLabel="Pause the record"
                variant="cream"
                size="lg"
              />
              <FollowButton artistId={artist.id} variant="cream" />
              <ShareButton path={`/albums/${album.id}`} label="Share" />
            </div>
          </div>
        </div>
      </section>

      <div className="mt-9 grid gap-9 xl:grid-cols-[1.45fr_0.55fr]">
        <div className="min-w-0">
          <SectionHeader
            eyebrow="Tracklist"
            title="Front to back"
            description="Sequenced the way the artist intended. Press play and leave it alone."
            accent={album.theme.a}
          />
          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
            <TrackList list={list} showAlbum={false} header={false} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px] uppercase tracking-[0.16em] text-secondary">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              Original generative sleeve
            </span>
            <span>{totalRuntime(list)} · {album.year}</span>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              About the record
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-secondary">{album.blurb}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="rounded-full border border-cream/10 bg-cream/[0.03] px-2.5 py-1 text-[12px] text-secondary">
                {album.kind}
              </span>
              <span className="rounded-full border border-cream/10 bg-cream/[0.03] px-2.5 py-1 text-[12px] text-secondary">
                {artist.genres[0]}
              </span>
              <span className="rounded-full border border-cream/10 bg-cream/[0.03] px-2.5 py-1 text-[12px] text-secondary">
                {album.year}
              </span>
            </div>
          </div>

          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Credits
            </p>
            <dl className="mt-2 space-y-1.5 text-[12px]">
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Artist</dt>
                <dd className="text-right text-cream/65">{artist.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Format</dt>
                <dd className="text-right text-cream/65">{album.kind}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Released</dt>
                <dd className="text-right text-cream/65">{album.year}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Audio</dt>
                <dd className="text-right text-cream/65">Original synth beds</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-panel border border-aqua/20 bg-aqua/[0.06] p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-aqua">
              <Headphones className="h-3 w-3" />
              Listen closely
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-secondary">
              The sleeve changes colour with the record&apos;s motif. Open the album on the now
              playing screen to see it move.
            </p>
          </div>
        </aside>
      </div>

      {more.length ? (
        <section className="mt-12">
          <SectionHeader
            eyebrow={`More from ${artist.name.split(" ")[0]}`}
            title="Keep the record on"
            accent={artist.accent}
            href={`/artists/${artist.id}`}
            actionLabel="Artist profile"
          />
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {more.map((item) => (
              <AlbumCard key={item.id} album={item} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-12">
        <SectionHeader
          eyebrow="Same shelf"
          title="Records that sit beside it"
          accent={album.theme.b}
          href="/explore"
          actionLabel="Explore the catalogue"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {related.map((item) => (
            <AlbumCard key={item.id} album={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
