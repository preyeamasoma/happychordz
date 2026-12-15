"use client";

import { useDeferredValue, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Disc3,
  Headphones,
  ListMusic,
  Mic2,
  Radio,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { AlbumCard } from "@/components/cards/AlbumCard";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { PlaylistCard } from "@/components/cards/PlaylistCard";
import { RoomCard } from "@/components/cards/RoomCard";
import { TrackList } from "@/components/cards/TrackRow";
import {
  albums,
  artists,
  getAlbum,
  getArtist,
  moods,
  playlists,
  rooms,
  tracks,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type Kind = "all" | "tracks" | "albums" | "artists" | "playlists" | "rooms";

const kinds: { id: Kind; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "tracks", label: "Tracks" },
  { id: "albums", label: "Albums" },
  { id: "artists", label: "Artists" },
  { id: "playlists", label: "Playlists" },
  { id: "rooms", label: "Rooms" },
];

const trending = ["Lagos Afterglow", "Ayo Kéyé", "Afro house", "Hyperpop", "3AM", "Sunday reset"];

const shortcuts = [
  {
    href: "/explore?view=charts",
    label: "The chart",
    copy: "What the whole platform is playing.",
    icon: Headphones,
    accent: "#FF6B6B",
  },
  {
    href: "/playlists",
    label: "Playlists",
    copy: "Eight mixes with somewhere to be.",
    icon: ListMusic,
    accent: "#FF6B9D",
  },
  {
    href: "/social",
    label: "Vibe rooms",
    copy: "Live listening with actual people.",
    icon: Radio,
    accent: "#C4F36B",
  },
];

export function SearchPanel({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState<Kind>("all");
  const deferred = useDeferredValue(query.trim().toLowerCase());

  const matchedTracks = deferred
    ? tracks.filter((track) => {
        const artist = getArtist(track.artistId);
        const album = getAlbum(track.albumId);
        return [track.title, track.genre, artist?.name, album?.title, ...track.moods]
          .join(" ")
          .toLowerCase()
          .includes(deferred);
      })
    : [];

  const matchedAlbums = deferred
    ? albums.filter((album) => {
        const artist = getArtist(album.artistId);
        return [album.title, album.kind, album.year, artist?.name, album.blurb]
          .join(" ")
          .toLowerCase()
          .includes(deferred);
      })
    : [];

  const matchedArtists = deferred
    ? artists.filter((artist) =>
        [artist.name, artist.handle, artist.origin, artist.tagline, ...artist.genres]
          .join(" ")
          .toLowerCase()
          .includes(deferred),
      )
    : [];

  const matchedPlaylists = deferred
    ? playlists.filter((playlist) =>
        [playlist.title, playlist.subtitle, playlist.tag, playlist.curator]
          .join(" ")
          .toLowerCase()
          .includes(deferred),
      )
    : [];

  const matchedRooms = deferred
    ? rooms.filter((room) => {
        const host = getArtist(room.hostId);
        return [room.name, room.vibe, room.topic, host?.name].join(" ").toLowerCase().includes(deferred);
      })
    : [];

  const total =
    matchedTracks.length +
    matchedAlbums.length +
    matchedArtists.length +
    matchedPlaylists.length +
    matchedRooms.length;

  const show = (section: Kind) => kind === "all" || kind === section;
  const onSearch = (event: FormEvent) => event.preventDefault();

  return (
    <div className="space-y-8">
      <form onSubmit={onSearch} role="search" className="relative">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-40 rounded-full bg-violet/10 blur-[70px]" />
        <div className="relative flex items-center gap-3 rounded-[24px] border border-cream/12 bg-cream/[0.04] px-4 py-2 shadow-soft transition-colors focus-within:border-violet/45 sm:px-5">
          <Search className="h-5 w-5 shrink-0 text-violet" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Artists, tracks, albums, rooms…"
            aria-label="Search the catalogue"
            autoComplete="off"
            className="h-12 min-w-0 flex-1 bg-transparent text-[16px] text-cream placeholder:text-secondary focus:outline-none sm:text-[18px]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="flex h-8 w-8 items-center justify-center rounded-full text-secondary transition-colors hover:bg-cream/[0.07] hover:text-cream"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span className="hidden items-center gap-1 rounded-full border border-cream/10 px-2 py-1 text-[12px] text-secondary sm:flex">
              demos, moods, rooms
            </span>
          )}
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter search results">
        {kinds.map((item) => {
          const count =
            item.id === "tracks"
              ? matchedTracks.length
              : item.id === "albums"
                ? matchedAlbums.length
                : item.id === "artists"
                  ? matchedArtists.length
                  : item.id === "playlists"
                    ? matchedPlaylists.length
                    : item.id === "rooms"
                      ? matchedRooms.length
                      : total;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setKind(item.id)}
              aria-pressed={kind === item.id}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                kind === item.id
                  ? "border-cream/40 bg-cream text-ink-950"
                  : "border-cream/10 bg-cream/[0.03] text-secondary hover:border-cream/25 hover:text-cream",
              )}
            >
              {item.label}
              {deferred ? (
                <span
                  className={cn(
                    "tabular-nums text-[12px]",
                    kind === item.id ? "text-ink-950/75" : "text-secondary",
                  )}
                >
                  {count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {!deferred ? (
        <div className="space-y-10">
          <section>
            <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">
              <Sparkles className="h-3 w-3 text-violet" />
              Trending searches
            </div>
            <div className="flex flex-wrap gap-2">
              {trending.map((term, index) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="group inline-flex items-center gap-2 rounded-full border border-cream/10 bg-cream/[0.025] px-3.5 py-2 text-[12.5px] text-secondary transition-colors hover:border-cream/25 hover:text-cream"
                >
                  <span className="font-display text-[12px] tabular-nums text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {term}
                  <ArrowUpRight className="h-3 w-3 text-secondary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">
              <Disc3 className="h-3 w-3 text-gold" />
              Start with a feeling
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {moods.slice(0, 4).map((mood) => (
                <Link
                  key={mood.id}
                  href={`/moodmatch?mood=${mood.id}`}
                  className="on-dark group relative overflow-hidden rounded-2xl border border-cream/10 p-4 transition-colors hover:border-cream/25"
                  style={{
                    background: `linear-gradient(145deg, ${mood.theme.base} 0%, #171426 80%)`,
                  }}
                >
                  <div
                    className="absolute -bottom-8 -right-8 h-24 w-24 rounded-full opacity-50 blur-[1px] transition-transform duration-500 group-hover:scale-110"
                    style={{ background: `${mood.accent}33` }}
                  />
                  <p className="relative font-display text-lg font-semibold tracking-[-0.03em] text-cream">
                    {mood.name}
                  </p>
                  <p className="relative mt-1 line-clamp-2 text-[12px] leading-snug text-secondary">
                    {mood.blurb}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">
              <Headphones className="h-3 w-3 text-leaf" />
              Or skip straight to
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {shortcuts.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-start gap-3 rounded-2xl border border-cream/[0.08] bg-cream/[0.02] p-4 transition-colors hover:border-cream/20 hover:bg-cream/[0.045]"
                  >
                    <span
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${item.accent}18`, color: item.accent }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-cream">
                        {item.label}
                        <ArrowUpRight className="h-3 w-3 text-secondary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-secondary">
                        {item.copy}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      ) : total === 0 ? (
        <div className="rounded-hero border border-cream/10 bg-ink-950/50 px-6 py-16 text-center">
          <p className="eyebrow text-secondary">No matches</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tightest text-cream">
            Nothing for “{query.trim()}”.
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-secondary">
            Try a broader term, check the spelling, or let the catalogue surprise you instead.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/explore"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-cream px-4 text-sm font-semibold text-ink-950 transition-colors hover:bg-lime"
            >
              Explore the catalogue
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setQuery("Lagos")}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-cream/15 px-4 text-sm font-medium text-cream/70 transition-colors hover:border-cream/30 hover:text-cream"
            >
              Try “Lagos”
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          <p className="text-[12px] uppercase tracking-[0.16em] text-secondary">
            {total} result{total === 1 ? "" : "s"} for “{query.trim()}”
          </p>

          {kind === "tracks" || (kind === "all" && matchedTracks.length > 0) ? (
            <section>
              <SearchHeading icon={Disc3} label="Tracks" count={matchedTracks.length} accent="#C4F36B" />
              <TrackList list={matchedTracks.slice(0, 10)} showAlbum />
            </section>
          ) : null}

          {kind === "albums" || (kind === "all" && matchedAlbums.length > 0) ? (
            <section>
              <SearchHeading icon={ListMusic} label="Albums" count={matchedAlbums.length} accent="#FFC857" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {matchedAlbums.slice(0, 5).map((album) => (
                  <AlbumCard key={album.id} album={album} />
                ))}
              </div>
            </section>
          ) : null}

          {kind === "artists" || (kind === "all" && matchedArtists.length > 0) ? (
            <section>
              <SearchHeading icon={Mic2} label="Artists" count={matchedArtists.length} accent="#35D6C5" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6">
                {matchedArtists.slice(0, 6).map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} align="center" />
                ))}
              </div>
            </section>
          ) : null}

          {kind === "playlists" || (kind === "all" && matchedPlaylists.length > 0) ? (
            <section>
              <SearchHeading icon={ListMusic} label="Playlists" count={matchedPlaylists.length} accent="#FF6B9D" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
                {matchedPlaylists.slice(0, 4).map((playlist) => (
                  <PlaylistCard key={playlist.id} playlist={playlist} />
                ))}
              </div>
            </section>
          ) : null}

          {kind === "rooms" || (kind === "all" && matchedRooms.length > 0) ? (
            <section>
              <SearchHeading icon={Radio} label="Vibe rooms" count={matchedRooms.length} accent="#FF6B6B" />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {matchedRooms.slice(0, 3).map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

function SearchHeading({
  icon: Icon,
  label,
  count,
  accent,
}: {
  icon: typeof Disc3;
  label: string;
  count: number;
  accent: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <span
        className="flex h-6 w-6 items-center justify-center rounded-lg"
        style={{ backgroundColor: `${accent}18`, color: accent }}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <h2 className="font-display text-[19px] font-semibold tracking-[-0.03em] text-cream">{label}</h2>
      <span className="text-[12px] tabular-nums text-secondary">{count}</span>
    </div>
  );
}
