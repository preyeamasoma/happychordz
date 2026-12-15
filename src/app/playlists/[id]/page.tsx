import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Headphones, ListMusic, Sparkles } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { TrackList } from "@/components/cards/TrackRow";
import { PlaylistCard } from "@/components/cards/PlaylistCard";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { SavePlaylistButton } from "@/components/ui/SavePlaylistButton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  formatCount,
  getArtist,
  getPlaylist,
  moodTracks,
  playlistTracks,
  playlists,
  totalRuntime,
} from "@/lib/data";

export function generateStaticParams() {
  return playlists.map((playlist) => ({ id: playlist.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const playlist = getPlaylist(id);
  if (!playlist) return { title: "Playlist not found" };
  return {
    title: playlist.title,
    description: playlist.subtitle,
  };
}

export default async function PlaylistDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playlist = getPlaylist(id);
  if (!playlist) notFound();

  const list = playlistTracks(playlist);
  const curator = playlist.curatorId ? getArtist(playlist.curatorId) : undefined;
  const related = playlists
    .filter((item) => item.id !== playlist.id)
    .sort((a, b) => {
      const scoreA = a.mood === playlist.mood ? 1 : 0;
      const scoreB = b.mood === playlist.mood ? 1 : 0;
      return scoreB - scoreA;
    })
    .slice(0, 4);
  const mood = playlist.mood
    ? [...moodTracks(playlist.mood)].slice(0, 4)
    : [];

  return (
    <div>
      <Link
        href="/playlists"
        className="mb-7 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary transition-colors hover:text-cream"
      >
        <ArrowLeft className="h-3 w-3" />
        All playlists
      </Link>

      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10 p-5 sm:p-8 lg:p-10"
        style={{
          background: `radial-gradient(90% 130% at 95% 0%, ${playlist.theme.a}2b 0%, transparent 55%), radial-gradient(70% 100% at 0% 100%, ${playlist.theme.b}1c 0%, transparent 55%), ${playlist.theme.base}`,
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.13] mix-blend-overlay" />
        <div className="relative grid gap-8 md:grid-cols-[230px_1fr] lg:grid-cols-[280px_1fr] lg:gap-10">
          <div className="relative mx-auto w-full max-w-[280px] md:mx-0">
            <div className="absolute inset-6 rounded-full bg-ink-950/30 blur-2xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[22px] shadow-sleeve">
              <div className="aspect-square">
                <CoverArt theme={playlist.theme} title={playlist.title} seed={playlist.id} />
              </div>
              <div className="absolute inset-0 ring-1 ring-inset ring-cream/10" />
              <span className="absolute left-4 top-4 rounded-full border border-cream/20 bg-ink-950/45 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-cream/75 backdrop-blur-md">
                {playlist.tag}
              </span>
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-end">
            <p className="eyebrow flex items-center gap-2 text-secondary">
              <ListMusic className="h-3.5 w-3.5" />
              Playlist · {playlist.tag}
            </p>
            <h1 className="mt-3 font-display text-[clamp(38px,6vw,72px)] font-bold leading-[0.9] tracking-tightest text-cream">
              {playlist.title}
            </h1>
            <p className="mt-4 max-w-[560px] text-[13.5px] leading-relaxed text-secondary">
              {playlist.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-secondary">
              <span className="flex items-center gap-1.5">
                {curator ? (
                  <>
                    <span
                      className="h-5 w-5 overflow-hidden rounded-full ring-1 ring-cream/20"
                      aria-hidden="true"
                    >
                      <CoverArt theme={curator.theme} title={curator.name} seed={curator.id} portrait />
                    </span>
                    <Link href={`/artists/${curator.id}`} className="hover:text-cream">
                      {playlist.curator}
                    </Link>
                  </>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-leaf" />
                    {playlist.curator}
                  </span>
                )}
              </span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{list.length} tracks</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{totalRuntime(list)}</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{formatCount(playlist.saves)} saves</span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <PlayCollectionButton
                tracks={list}
                label="Play playlist"
                playingLabel="Pause playlist"
                variant="cream"
                size="lg"
              />
              <SavePlaylistButton playlistId={playlist.id} variant="cream" />
              {/* A playlist cannot be shared until the listener has one to share. */}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/10 px-3 py-2 text-[12px] uppercase tracking-[0.14em] text-secondary">
                <Headphones className="h-3 w-3" />
                Best with headphones
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-9 grid gap-9 xl:grid-cols-[1.45fr_0.55fr]">
        <div className="min-w-0">
          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
            <TrackList list={list} showAlbum />
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] text-secondary">
            <Sparkles className="h-3 w-3" />
            {list.length} tracks · sequenced by {playlist.curator}
          </p>
        </div>

        <aside className="space-y-4">
          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Sleeve notes
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-secondary">{playlist.subtitle}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Sequenced", playlist.mood ?? "mixed", playlist.tag].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-cream/10 bg-cream/[0.03] px-2.5 py-1 text-[12px] capitalize text-secondary"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {mood.length ? (
            <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Same frequency
              </p>
              <p className="mt-1 text-[12px] text-secondary">Tracks sharing this mix&apos;s mood.</p>
              <div className="mt-3 space-y-1">
                {mood.map((track) => (
                  <Link
                    key={track.id}
                    href={`/albums/${track.albumId}`}
                    className="group flex items-center gap-2.5 rounded-lg px-1 py-1.5 transition-colors hover:bg-cream/[0.04]"
                  >
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded-md">
                      <CoverArt
                        theme={getArtist(track.artistId)!.theme}
                        title={track.title}
                        seed={track.id}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] text-cream/70">{track.title}</p>
                      <p className="truncate text-[12px] text-secondary">
                        {getArtist(track.artistId)?.name}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Credits
            </p>
            <dl className="mt-2 space-y-1.5 text-[12px]">
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Curated by</dt>
                <dd className="text-right text-cream/65">{playlist.curator}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Tracks</dt>
                <dd className="tabular-nums text-cream/65">{list.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Runtime</dt>
                <dd className="text-cream/65">{totalRuntime(list)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Artwork</dt>
                <dd className="text-cream/65">Generative sleeve</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <SectionHeader
          eyebrow="More mixes"
          title="Keep pulling the thread"
          accent={playlist.theme.b}
          href="/playlists"
          actionLabel="All playlists"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
          {related.map((item) => (
            <PlaylistCard key={item.id} playlist={item} />
          ))}
        </div>
      </section>

      <div className="mt-10 flex items-center justify-between rounded-2xl border border-cream/[0.07] bg-cream/[0.02] px-4 py-3">
        <p className="text-[12px] text-secondary">
          Ends with {list[list.length - 1]?.title ?? "silence"} ·{" "}
          {list[list.length - 1]?.year ?? ""}
        </p>
        <Link
          href={`/albums/${list[list.length - 1]?.albumId ?? ""}`}
          className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
        >
          Open the sleeve
          <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
