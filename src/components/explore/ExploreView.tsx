"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Disc3,
  Flame,
  Headphones,
  Radio,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Scroller } from "@/components/ui/Scroller";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { AlbumCard } from "@/components/cards/AlbumCard";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { GenreCard } from "@/components/cards/GenreCard";
import { PlaylistTile } from "@/components/cards/PlaylistCard";
import { TrackList } from "@/components/cards/TrackRow";
import { CoverArt } from "@/components/art/CoverArt";
import {
  albums,
  artists,
  formatCount,
  genreAlbums,
  genreArtists,
  genreTracks,
  genres,
  getGenre,
  playlists,
  popularArtists,
  totalRuntime,
  tracks,
  undergroundTracks,
} from "@/lib/data";
import { cn, pluralize } from "@/lib/utils";

const views = [
  { id: "edit", label: "The edit", href: "/explore" },
  { id: "charts", label: "Charts", href: "/explore?view=charts" },
  { id: "new", label: "New", href: "/explore?view=new" },
  { id: "genres", label: "Genres", href: "/explore?view=genres" },
];

const chart = [...tracks].sort((a, b) => b.plays - a.plays);
const freshTracks = [...tracks].sort((a, b) => b.year - a.year || b.plays - a.plays);

export function ExploreView() {
  const params = useSearchParams();
  const genre = params.get("genre") ? getGenre(params.get("genre") as string) : undefined;
  const rawView = params.get("view");
  const view = genre ? "genre" : rawView === "charts" || rawView === "new" || rawView === "genres" ? rawView : "edit";

  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title={
          <>
            Find the next
            <br />
            <span className="text-gradient">favourite.</span>
          </>
        }
        description="No infinite feed. Just scenes, records and people worth following — laid out like a good record shop."
        accent="#FF6B6B"
        aside={
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-cream/10 bg-cream/[0.06] lg:w-[330px]">
            {[
              { value: tracks.length, label: "tracks" },
              { value: artists.length, label: "artists" },
              { value: genres.length, label: "genres" },
            ].map((stat) => (
              <div key={stat.label} className="bg-ink-950/60 px-3 py-3 text-center">
                <p className="font-display text-xl font-semibold tabular-nums text-cream">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[12px] uppercase tracking-[0.16em] text-secondary">
                  {stat.label}
                </p>
              </div>
            ))}
            <Link
              href="/moodmatch"
              className="col-span-3 flex items-center justify-between gap-3 border-t border-cream/10 bg-violet/10 px-4 py-2.5 text-left transition-colors hover:bg-violet/20"
            >
              <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-violet">
                <Sparkles className="h-3.5 w-3.5" />
                MoodMatch
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-violet" />
            </Link>
          </div>
        }
      />

      <div className="sticky top-[72px] z-20 -mx-4 border-y border-cream/[0.07] bg-ink/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
          <div className="flex shrink-0 items-center gap-1 rounded-full border border-cream/10 bg-cream/[0.03] p-1">
            {views.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  view === item.id
                    ? "bg-cream text-ink-950"
                    : "text-secondary hover:text-cream",
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <span className="mx-1 h-4 w-px shrink-0 bg-cream/10" aria-hidden="true" />
          <Link
            href="/explore"
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
              !genre
                ? "border-lime/40 bg-lime/10 text-leaf"
                : "border-cream/10 text-secondary hover:border-cream/25 hover:text-cream",
            )}
          >
            All scenes
          </Link>
          {genres.map((item) => (
            <Link
              key={item.slug}
              href={`/explore?genre=${item.slug}`}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors",
                genre?.slug === item.slug
                  ? "border-cream/40 bg-cream text-ink-950"
                  : "border-cream/10 text-secondary hover:border-cream/25 hover:text-cream",
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>

      {genre ? (
        <GenreView slug={genre.slug} />
      ) : view === "charts" ? (
        <ChartsView />
      ) : view === "new" ? (
        <NewView />
      ) : view === "genres" ? (
        <GenresView />
      ) : (
        <EditView />
      )}
    </div>
  );
}

function GenreView({ slug }: { slug: string }) {
  const genre = getGenre(slug)!;
  const list = genreTracks(slug);
  const related = genreAlbums(slug);
  const people = genreArtists(slug);
  const scenePlaylist = playlists.find((playlist) => playlist.tag.toLowerCase().includes("underground")) ?? playlists[0];

  return (
    <div className="mt-8 space-y-12">
      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10 p-6 sm:p-9 lg:p-11"
        style={{
          background: `radial-gradient(80% 120% at 95% 0%, ${genre.theme.a}2e 0%, transparent 55%), radial-gradient(70% 100% at 0% 100%, ${genre.theme.b}1f 0%, transparent 55%), ${genre.theme.base}`,
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.12] mix-blend-overlay" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="eyebrow text-secondary">Scene profile</p>
            <h2 className="mt-3 font-display text-[clamp(40px,6vw,72px)] font-bold leading-[0.92] tracking-tightest text-cream">
              {genre.name}
            </h2>
            <p className="mt-4 max-w-[470px] text-sm leading-relaxed text-secondary">
              {genre.blurb} This shelf collects {list.length} plays across {related.length}{" "}
              releases, from the obvious entry points to the deep cuts.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <PlayCollectionButton
                tracks={list}
                label="Play the scene"
                playingLabel="Pause the scene"
                variant="cream"
                size="lg"
              />
              <Link
                href={`/playlists/${scenePlaylist.id}`}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-cream/15 px-5 text-sm font-medium text-cream/80 transition-colors hover:border-cream/30 hover:text-cream"
              >
                <Radio className="h-4 w-4" />
                Scene radio
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-secondary">
              <span className="flex items-center gap-1.5">
                <Disc3 className="h-3.5 w-3.5 text-secondary" />
                {pluralize(genre.count, "release")} in the wild
              </span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{totalRuntime(list)} of selected listening</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[360px]">
            <div className="absolute inset-6 rounded-full bg-ink-950/50 blur-3xl" aria-hidden="true" />
            <div className="relative -rotate-3 overflow-hidden rounded-[26px] shadow-sleeve transition-transform duration-700 hover:rotate-0">
              <div className="aspect-square">
                <CoverArt theme={genre.theme} title={genre.name} seed={`genre-${genre.slug}`} />
              </div>
              <span className="absolute left-4 top-4 rounded-full border border-cream/20 bg-ink-950/45 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.2em] text-cream/75 backdrop-blur-md">
                HC—scene
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="min-w-0">
          <SectionHeader
            eyebrow="The shelf"
            title={`${genre.name} essentials`}
            description="Ordered by what the room keeps asking for."
            accent={genre.theme.a}
            href="/explore?view=charts"
            actionLabel="All charts"
          />
          <TrackList list={list} showGenre={false} showPlays />
        </div>
        <div>
          <SectionHeader eyebrow="Deep end" title="Underground radar" accent="#C4F36B" />
          <div className="space-y-2">
            {undergroundTracks.slice(0, 4).map((track) => (
              <Link
                key={track.id}
                href={`/albums/${track.albumId}`}
                className="group flex items-center gap-3 rounded-2xl border border-cream/[0.07] bg-cream/[0.02] p-2.5 transition-colors hover:border-cream/20 hover:bg-cream/[0.045]"
              >
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                  <CoverArt
                    theme={artists.find((artist) => artist.id === track.artistId)!.theme}
                    title={track.title}
                    seed={track.id}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-cream">{track.title}</p>
                  <p className="mt-0.5 truncate text-[12px] text-secondary">
                    {artists.find((artist) => artist.id === track.artistId)?.name}
                  </p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-secondary transition-colors group-hover:text-leaf" />
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Put it on
            </p>
            <div className="mt-2 space-y-1">
              {playlists.slice(0, 3).map((playlist) => (
                <PlaylistTile key={playlist.id} playlist={playlist} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="People"
          title={`Voices in ${genre.name}`}
          accent={genre.theme.b}
          href="/artists"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6">
          {people.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} align="center" />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Releases"
          title="Records from this shelf"
          accent={genre.theme.a}
          href="/explore?view=new"
          actionLabel="New releases"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {related.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      </section>
    </div>
  );
}

function EditView() {
  const featureGenre = genres[0];
  return (
    <div className="mt-8 space-y-12">
      <section className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <Link
          href={`/explore?genre=${featureGenre.slug}`}
          className="on-dark group relative overflow-hidden rounded-hero border border-cream/10 p-6 sm:p-8"
          style={{
            background: `linear-gradient(120deg, ${featureGenre.theme.base} 0%, #171426 72%)`,
          }}
        >
          <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full blur-[70px]" style={{ background: `${featureGenre.theme.a}26` }} />
          <div className="relative flex h-full min-h-[230px] flex-col justify-between gap-10">
            <div className="flex items-start justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.18em] text-gold">
                <Flame className="h-3 w-3" />
                Scene of the week
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-secondary transition-colors group-hover:border-cream/40 group-hover:bg-cream group-hover:text-ink-950">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div>
              <h2 className="font-display text-[clamp(38px,5vw,58px)] font-bold leading-none tracking-tightest text-cream">
                {featureGenre.name}
              </h2>
              <p className="mt-3 max-w-[380px] text-[13px] leading-relaxed text-secondary">
                {featureGenre.blurb} The records everyone in Lagos is sending to the group chat.
              </p>
              <div className="mt-5 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                {pluralize(featureGenre.count, "release")}
                <span className="h-1 w-1 rounded-full bg-cream/20" />
                {pluralize(genreArtists(featureGenre.slug).length, "artist")}
              </div>
            </div>
          </div>
        </Link>

        <div className="rounded-hero border border-cream/10 bg-ink-950/60 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">
              On repeat this week
            </p>
            <Headphones className="h-3.5 w-3.5 text-secondary" />
          </div>
          <div className="mt-3 space-y-1">
            {chart.slice(0, 5).map((track, index) => {
              const artist = artists.find((item) => item.id === track.artistId);
              return (
                <Link
                  key={track.id}
                  href={`/albums/${track.albumId}`}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-cream/[0.04]"
                >
                  <span className="w-5 shrink-0 font-display text-sm tabular-nums text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg">
                    <CoverArt theme={artist!.theme} title={track.title} seed={track.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-cream">{track.title}</p>
                    <p className="truncate text-[12px] text-secondary">{artist?.name}</p>
                  </div>
                  <span className="text-[12px] tabular-nums text-secondary">
                    {formatCount(track.plays)}
                  </span>
                </Link>
              );
            })}
          </div>
          <Link
            href="/explore?view=charts"
            className="mt-3 flex items-center justify-between rounded-xl border border-cream/[0.07] px-3 py-2 text-[12px] font-medium text-secondary transition-colors hover:border-cream/20 hover:text-cream"
          >
            See the full chart
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Browse"
          title="Shelves, not algorithms"
          description="Ten scenes, each with its own gravity."
          accent="#FFC857"
          href="/explore?view=genres"
          actionLabel="All genres"
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {genres.slice(0, 6).map((item, index) => (
            <GenreCard
              key={item.slug}
              genre={item}
              large={index === 0}
              className={index === 0 ? "sm:col-span-2 xl:col-span-1" : undefined}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="min-w-0">
          <SectionHeader
            eyebrow="Charts"
            title="The big room"
            description="Ranked by plays across Happychordz this week."
            accent="#FF6B6B"
            href="/explore?view=charts"
          />
          <TrackList list={chart.slice(0, 7)} showPlays />
        </div>
        <div>
          <SectionHeader eyebrow="Fresh" title="Just landed" accent="#C4F36B" href="/explore?view=new" />
          <div className="grid grid-cols-2 gap-x-3 gap-y-6">
            {albums.slice(0, 4).map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="People"
          title="On our radar"
          description="Follow now, say you were early later."
          accent="#35D6C5"
          href="/artists"
        />
        <Scroller trackClassName="gap-4">
          {popularArtists.map((artist) => (
            <ArtistCard
              key={artist.id}
              artist={artist}
              className="w-[150px] shrink-0 sm:w-[178px]"
            />
          ))}
        </Scroller>
      </section>
    </div>
  );
}

function ChartsView() {
  return (
    <div className="mt-8 space-y-10">
      <section className="relative overflow-hidden rounded-hero border border-cream/10 bg-ink-950 px-6 py-10 sm:px-10">
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 100% at 80% 0%, rgba(255,107,107,0.18), transparent 60%), radial-gradient(50% 80% at 0% 100%, rgba(139,124,255,0.16), transparent 60%)" }} />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-coral">The Happychordz 40</p>
            <h2 className="mt-2 font-display text-[44px] font-bold leading-none tracking-tightest sm:text-[62px]">
              This week&apos;s
              <br />
              <span className="text-gradient">big room.</span>
            </h2>
            <p className="mt-3 max-w-[430px] text-[13px] leading-relaxed text-secondary">
              A living chart of what the whole platform is playing. Updated every Monday at
              midnight, Lagos time.
            </p>
          </div>
          <PlayCollectionButton
            tracks={chart.slice(0, 20)}
            label="Play the chart"
            playingLabel="Pause the chart"
            variant="cream"
            size="lg"
          />
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="min-w-0">
          <SectionHeader eyebrow="Top 40" title="The chart" accent="#FF6B6B" />
          <TrackList list={chart} showPlays showGenre />
        </div>
        <div>
          <SectionHeader eyebrow="Climbers" title="Biggest jumps" accent="#C4F36B" />
          <div className="space-y-2">
            {chart.slice(8, 14).map((track, index) => {
              const artist = artists.find((item) => item.id === track.artistId);
              return (
                <div
                  key={track.id}
                  className="flex items-center gap-3 rounded-xl border border-cream/[0.06] bg-cream/[0.02] px-3 py-2.5"
                >
                  <span className="font-display text-sm font-semibold text-leaf">
                    +{index + 3}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-cream">{track.title}</p>
                    <p className="truncate text-[12px] text-secondary">{artist?.name}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Chart notes
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-secondary">
              Lagos Afterglow holds the top spot for a third week. Underground techno from Nairobi
              is the fastest-growing scene, up 38% week on week.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function NewView() {
  const latest = albums.filter((album) => album.year >= 2025).slice(0, 12);
  return (
    <div className="mt-8 space-y-10">
      <SectionHeader
        eyebrow="Fresh out"
        title="New this month"
        description="Sleeves that arrived in the last thirty days, newest first."
        accent="#C4F36B"
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {latest.map((album) => (
          <AlbumCard key={album.id} album={album} />
        ))}
      </div>
      <section>
        <SectionHeader
          eyebrow="Singles & deep cuts"
          title="Latest tracks"
          accent="#35D6C5"
          href="/explore"
          actionLabel="The edit"
        />
        <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
          <TrackList list={freshTracks.slice(0, 14)} showPlays />
        </div>
      </section>
      <section>
        <SectionHeader eyebrow="Playlists" title="New mixes" accent="#FF6B9D" href="/playlists" />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {playlists.slice(4).map((playlist) => (
            <PlaylistTile key={playlist.id} playlist={playlist} />
          ))}
        </div>
      </section>
    </div>
  );
}

function GenresView() {
  return (
    <div className="mt-8 space-y-10">
      <SectionHeader
        eyebrow="Genres"
        title="Ten ways in"
        description="Pick a shelf. Follow it somewhere unexpected."
        accent="#FFC857"
        href="/moodmatch"
        actionLabel="Try MoodMatch"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {genres.map((genre, index) => (
          <GenreCard
            key={genre.slug}
            genre={genre}
            large={index === 0 || index === 5}
            className={index === 0 ? "md:col-span-2 xl:col-span-1" : undefined}
          />
        ))}
      </div>
    </div>
  );
}
