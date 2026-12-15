"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  Disc3,
  Heart,
  ListMusic,
  Mic2,
  Sparkles,
} from "lucide-react";
import { TrackList } from "@/components/cards/TrackRow";
import { PlaylistCard } from "@/components/cards/PlaylistCard";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { FollowButton } from "@/components/ui/FollowButton";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { CoverArt } from "@/components/art/CoverArt";
import { Avatar, Badge } from "@/components/ui/primitives";
import { useLibrary } from "@/components/providers/LibraryProvider";
import {
  artists,
  formatCount,
  getArtist,
  getTrack,
  playlists,
  type Track,
} from "@/lib/data";
import { cn, pluralize } from "@/lib/utils";

type Tab = "liked" | "recents" | "following" | "saved";

const tabs: { id: Tab; label: string; icon: typeof Heart }[] = [
  { id: "liked", label: "Liked songs", icon: Heart },
  { id: "recents", label: "Recently played", icon: Clock3 },
  { id: "following", label: "Following", icon: Mic2 },
  { id: "saved", label: "Saved playlists", icon: ListMusic },
];

export function LibraryView() {
  const { liked, recents, followed, saved } = useLibrary();
  const [tab, setTab] = useState<Tab>("liked");

  const likedTracks = useMemo(
    () => liked.map((id) => getTrack(id)).filter((track): track is Track => Boolean(track)),
    [liked],
  );
  const recentTracks = useMemo(
    () => recents.map((id) => getTrack(id)).filter((track): track is Track => Boolean(track)),
    [recents],
  );
  const followedArtists = useMemo(
    () => followed.map((id) => getArtist(id)).filter(Boolean),
    [followed],
  );
  const savedPlaylists = useMemo(
    () => playlists.filter((playlist) => saved.includes(playlist.id)),
    [saved],
  );

  const topGenres = useMemo(() => {
    const counts = new Map<string, number>();
    [...likedTracks, ...recentTracks].forEach((track) => {
      counts.set(track.genre, (counts.get(track.genre) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, [likedTracks, recentTracks]);

  const topArtists = useMemo(() => {
    const counts = new Map<string, number>();
    [...likedTracks, ...recentTracks].forEach((track) => {
      counts.set(track.artistId, (counts.get(track.artistId) ?? 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => getArtist(id))
      .filter(Boolean)
      .slice(0, 5);
  }, [likedTracks, recentTracks]);

  const activeTracks =
    tab === "liked" ? likedTracks : tab === "recents" ? recentTracks : tab === "saved" ? [] : [];

  return (
    <div className="space-y-8">
      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10 p-5 sm:p-8 lg:p-10"
        style={{
          background:
            "radial-gradient(90% 130% at 95% 0%, rgba(139,124,255,0.18) 0%, transparent 55%), radial-gradient(70% 100% at 0% 100%, rgba(53,214,197,0.12) 0%, transparent 55%), #141122",
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.13] mix-blend-overlay" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative shrink-0">
              <div className="absolute -inset-3 rounded-full bg-violet/25 blur-2xl" aria-hidden="true" />
              <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-full border border-cream/20 bg-gradient-to-br from-violet via-pink to-gold font-display text-2xl font-bold text-ink-950 sm:h-[92px] sm:w-[92px] sm:text-3xl">
                AO
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-ink bg-lime text-[12px] font-bold text-ink-950">
                24
              </span>
            </div>
            <div>
              <p className="eyebrow text-secondary">Your collection</p>
              <h1 className="mt-2 font-display text-[34px] font-bold leading-none tracking-tightest text-cream sm:text-[44px]">
                Ada&apos;s library.
              </h1>
              <p className="mt-2 max-w-[430px] text-[12.5px] leading-relaxed text-secondary">
                {pluralize(likedTracks.length, "liked song")}, {pluralize(followedArtists.length, "artist")} followed, {pluralize(savedPlaylists.length, "playlist")} saved. All of it yours.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[440px]">
            {[
              { label: "Liked", value: liked.length, icon: Heart, color: "#FF6B6B", href: "/library" },
              { label: "Recents", value: recents.length, icon: Clock3, color: "#35D6C5", href: "/library" },
              { label: "Following", value: followed.length, icon: Mic2, color: "#C4F36B", href: "/artists" },
              { label: "Saved", value: saved.length, icon: ListMusic, color: "#FFC857", href: "/playlists" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() =>
                    setTab(
                      stat.label === "Liked"
                        ? "liked"
                        : stat.label === "Recents"
                          ? "recents"
                          : stat.label === "Following"
                            ? "following"
                            : "saved",
                    )
                  }
                  className="rounded-2xl border border-cream/[0.08] bg-ink-950/40 px-3 py-3 text-left transition-colors hover:border-cream/20 hover:bg-ink-950/70"
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: stat.color }} />
                  <p className="mt-2 font-display text-xl font-semibold tabular-nums text-cream">
                    {stat.value}
                  </p>
                  <p className="text-[12px] uppercase tracking-[0.14em] text-secondary">{stat.label}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream/[0.08] pb-3">
        <div className="flex flex-wrap gap-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const count =
              item.id === "liked"
                ? likedTracks.length
                : item.id === "recents"
                  ? recentTracks.length
                  : item.id === "following"
                    ? followedArtists.length
                    : savedPlaylists.length;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-colors",
                  tab === item.id
                    ? "bg-cream text-ink-950"
                    : "text-secondary hover:bg-cream/[0.05] hover:text-cream",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
                <span
                  className={cn(
                    "tabular-nums text-[12px]",
                    tab === item.id ? "text-ink-950/75" : "text-secondary",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        {activeTracks.length ? (
          <PlayCollectionButton
            tracks={activeTracks}
            label={tab === "liked" ? "Play liked songs" : "Play recents"}
            playingLabel="Pause"
            size="sm"
            variant="outline"
          />
        ) : null}
      </div>

      {tab === "liked" ? (
        likedTracks.length ? (
          <div className="grid gap-8 xl:grid-cols-[1.4fr_0.6fr]">
            <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
              <TrackList list={likedTracks} showAlbum />
            </div>
            <div className="space-y-4">
              <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                  Your taste, lately
                </p>
                <div className="mt-3 space-y-2.5">
                  {topGenres.map(([genre, count]) => (
                    <div key={genre}>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-cream/65">{genre}</span>
                        <span className="tabular-nums text-secondary">{count}</span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-cream/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet to-aqua"
                          style={{ width: `${Math.min(100, (count / (topGenres[0]?.[1] ?? 1)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                  Most played artists
                </p>
                <div className="mt-3 space-y-1">
                  {topArtists.map((artist) =>
                    artist ? (
                      <Link
                        key={artist.id}
                        href={`/artists/${artist.id}`}
                        className="group flex items-center gap-2.5 rounded-xl px-1 py-1.5 transition-colors hover:bg-cream/[0.04]"
                      >
                        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
                          <CoverArt theme={artist.theme} title={artist.name} seed={artist.id} portrait />
                        </div>
                        <span className="min-w-0 flex-1 truncate text-[12.5px] text-cream/75 group-hover:text-cream">
                          {artist.name}
                        </span>
                        <ArrowUpRight className="h-3 w-3 text-secondary" />
                      </Link>
                    ) : null,
                  )}
                </div>
              </div>

              <Link
                href="/moodmatch"
                className="group flex items-center justify-between gap-3 rounded-panel border border-violet/25 bg-violet/[0.08] p-4 transition-colors hover:bg-violet/[0.14]"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-violet">
                    <Sparkles className="h-3 w-3" />
                    Need a new lane?
                  </p>
                  <p className="mt-1 text-[12px] text-secondary">Let MoodMatch read the room.</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-violet transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        ) : (
          <EmptyState
            title="No liked songs yet"
            copy="Tap the heart anywhere in Happychordz and it lands here."
            href="/explore"
            cta="Go find something"
          />
        )
      ) : null}

      {tab === "recents" ? (
        recentTracks.length ? (
          <div className="grid gap-8 xl:grid-cols-[1.4fr_0.6fr]">
            <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
              <TrackList list={recentTracks} showAlbum />
            </div>
            <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Your week
              </p>
              <p className="mt-2 font-display text-3xl font-semibold tracking-tightest text-cream">
                {recentTracks.length} plays
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-secondary">
                {topGenres[0]?.[0] ?? "Eclectic"} is your most-played sound right now. Keep going.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {topArtists.slice(0, 4).map((artist) =>
                  artist ? (
                    <Link
                      key={artist.id}
                      href={`/artists/${artist.id}`}
                      className="rounded-xl border border-cream/[0.07] px-2.5 py-2 text-[12px] text-secondary transition-colors hover:border-cream/20 hover:text-cream"
                    >
                      {artist.name}
                    </Link>
                  ) : null,
                )}
              </div>
            </div>
          </div>
        ) : (
          <EmptyState
            title="Nothing played yet"
            copy="Press play anywhere and your history will start filling up."
            href="/"
            cta="Back to discover"
          />
        )
      ) : null}

      {tab === "following" ? (
        followedArtists.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {followedArtists.map((artist) =>
              artist ? (
                <div key={artist.id} className="flex flex-col items-center">
                  <ArtistCard artist={artist} align="center" />
                  <FollowButton artistId={artist.id} size="sm" className="mt-3" />
                </div>
              ) : null,
            )}
          </div>
        ) : (
          <EmptyState
            title="Not following anyone yet"
            copy="Follow an artist and their new drops will meet you here."
            href="/artists"
            cta="Meet the artists"
          />
        )
      ) : null}

      {tab === "saved" ? (
        savedPlaylists.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {savedPlaylists.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No saved playlists"
            copy="Save a mix and it will wait for you here, sleeve and all."
            href="/playlists"
            cta="Browse playlists"
          />
        )
      ) : null}

      <section className="grid gap-6 rounded-hero border border-cream/[0.08] bg-ink-950/40 p-5 sm:grid-cols-3 sm:p-6">
        <div>
          <p className="eyebrow text-secondary">Your number</p>
          <p className="mt-2 font-display text-4xl font-semibold tabular-nums tracking-tightest text-cream">
            {formatCount(liked.length * 37 + recents.length * 11)}
          </p>
          <p className="mt-1 text-[12px] text-secondary">minutes listened this month</p>
        </div>
        <div className="sm:col-span-2 sm:border-l sm:border-cream/[0.07] sm:pl-6">
          <p className="eyebrow text-secondary">Top of your orbit</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {topArtists.map((artist) =>
              artist ? (
                <Link
                  key={artist.id}
                  href={`/artists/${artist.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-cream/10 bg-cream/[0.03] py-1 pl-1 pr-3 text-[12px] text-secondary transition-colors hover:border-cream/25 hover:text-cream"
                >
                  <Avatar name={artist.name} tone={artist.accent} className="h-6 w-6 text-[12px]" />
                  {artist.name}
                </Link>
              ) : null,
            )}
            {artists.slice(0, 1).map((artist) => (
              <Badge key={artist.id} tone="violet" className="h-8">
                <Disc3 className="h-3 w-3" /> curated for you
              </Badge>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function EmptyState({
  title,
  copy,
  href,
  cta,
}: {
  title: string;
  copy: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="rounded-hero border border-cream/10 bg-ink-950/40 px-6 py-14 text-center">
      <p className="eyebrow text-secondary">Nothing here yet</p>
      <h2 className="mt-3 font-display text-2xl font-semibold tracking-tightest text-cream">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-secondary">{copy}</p>
      <Link
        href={href}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-cream px-4 text-sm font-semibold text-ink-950 transition-colors hover:bg-lime"
      >
        {cta}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
