"use client";

import { Disc3, ListMusic, Mic2, Music2, Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { CoverArt } from "@/components/art/CoverArt";
import { Kbd } from "@/components/ui/primitives";
import {
  albums,
  artists,
  getArtist,
  playlists,
  tracks,
  formatTime,
  type Track,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type Action =
  | {
      kind: "track";
      id: string;
      label: string;
      sub: string;
      accent: string;
      track: Track;
    }
  | {
      kind: "artist" | "album" | "playlist";
      id: string;
      label: string;
      sub: string;
      accent: string;
      href: string;
    };

const quickLinks = [
  { label: "Home", sub: "Your daily mix", href: "/" },
  { label: "Explore", sub: "Genres, charts, new music", href: "/explore" },
  { label: "MoodMatch", sub: "Find your next obsession", href: "/moodmatch" },
  { label: "Vibe Rooms", sub: "Listen together, live", href: "/social" },
  { label: "My Library", sub: "Saved sounds", href: "/library" },
];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { playTrack } = usePlayer();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
      if (event.key === "Escape" && open) onOpenChange(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  const actions = useMemo<Action[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const trackMatches = tracks
      .filter((track) => {
        const artist = getArtist(track.artistId);
        return (
          track.title.toLowerCase().includes(q) ||
          track.genre.toLowerCase().includes(q) ||
          artist?.name.toLowerCase().includes(q)
        );
      })
      .slice(0, 4)
      .map<Action>((track) => ({
        kind: "track",
        id: track.id,
        label: track.title,
        sub: `${getArtist(track.artistId)?.name} · ${formatTime(track.durationSec)}`,
        accent: getArtist(track.artistId)?.accent ?? "#C4F36B",
        track,
      }));

    const artistMatches = artists
      .filter(
        (artist) =>
          artist.name.toLowerCase().includes(q) ||
          artist.genres.some((genre) => genre.toLowerCase().includes(q)),
      )
      .slice(0, 2)
      .map<Action>((artist) => ({
        kind: "artist",
        id: artist.id,
        label: artist.name,
        sub: artist.genres.join(" · "),
        accent: artist.accent,
        href: `/artists/${artist.id}`,
      }));

    const albumMatches = albums
      .filter((album) => album.title.toLowerCase().includes(q))
      .slice(0, 2)
      .map<Action>((album) => ({
        kind: "album",
        id: album.id,
        label: album.title,
        sub: `${getArtist(album.artistId)?.name} · ${album.year}`,
        accent: album.theme.a,
        href: `/albums/${album.id}`,
      }));

    const playlistMatches = playlists
      .filter(
        (playlist) =>
          playlist.title.toLowerCase().includes(q) ||
          playlist.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 2)
      .map<Action>((playlist) => ({
        kind: "playlist",
        id: playlist.id,
        label: playlist.title,
        sub: `${playlist.trackIds.length} tracks · ${playlist.curator}`,
        accent: playlist.theme.a,
        href: `/playlists/${playlist.id}`,
      }));

    return [...trackMatches, ...artistMatches, ...albumMatches, ...playlistMatches];
  }, [query]);

  const quicks = useMemo(
    () =>
      quickLinks.filter(
        (link) =>
          !query.trim() ||
          link.label.toLowerCase().includes(query.trim().toLowerCase()) ||
          link.sub.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  const commit = (action: Action) => {
    onOpenChange(false);
    if (action.kind === "track") {
      playTrack(action.track);
      return;
    }
    router.push(action.href);
  };

  const commitIndex = (index: number) => {
    if (query.trim()) {
      const action = actions[index];
      if (action) commit(action);
      else if (quicks[index]) router.push(quicks[index].href);
      return;
    }
    const link = quicks[index];
    if (link) router.push(link.href);
  };

  const total = query.trim() ? actions.length : quicks.length;

  return (
    <>
      {open ? (
        <div className="fixed inset-0 z-[96] flex items-start justify-center px-3 pt-[7vh] sm:px-4">
          <button
            type="button"
            aria-label="Close search"
            onClick={() => onOpenChange(false)}
            className="absolute inset-0 animate-fade bg-espresso/55"
          />
          <div
            className="relative w-full max-w-[620px] animate-rise overflow-hidden rounded-[10px] border-2 border-espresso/25 bg-paper shadow-[8px_8px_0_-2px_rgba(36,26,27,0.22)]"
            role="dialog"
            aria-modal="true"
            aria-label="Search"
          >
            <div className="flex items-center gap-3 border-b border-espresso/12 px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-espresso/35" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActive((prev) => (total ? (prev + 1) % total : 0));
                  }
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActive((prev) => (total ? (prev - 1 + total) % total : 0));
                  }
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitIndex(active);
                  }
                }}
                placeholder="Search tracks, artists, albums, rooms…"
                aria-label="Search query"
                className="h-6 flex-1 bg-transparent text-[15px] text-espresso placeholder:text-espresso/30 focus:outline-none"
              />
              <Kbd>Esc</Kbd>
            </div>

            <div className="max-h-[54vh] overflow-y-auto p-2">
              {query.trim() && actions.length === 0 && quicks.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-lg font-bold text-espresso">Nothing found for “{query}”</p>
                  <p className="mx-auto mt-1.5 max-w-xs text-[11.5px] leading-relaxed text-espresso/45">
                    Try a different spelling, a genre like “afro-fusion”, or browse the whole
                    catalogue.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      router.push(`/search?q=${encodeURIComponent(query)}`);
                    }}
                    className="press mt-4 inline-flex h-9 items-center gap-2 rounded-[5px] bg-espresso px-4 text-[11.5px] font-bold text-lime"
                  >
                    Search the full catalogue
                  </button>
                </div>
              ) : null}

              {query.trim()
                ? actions.map((action, index) => (
                    <button
                      key={`${action.kind}-${action.id}`}
                      type="button"
                      onMouseEnter={() => setActive(index)}
                      onClick={() => commit(action)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-[4px] px-2.5 py-2 text-left transition-colors",
                        active === index ? "bg-lime/70" : "hover:bg-espresso/[0.04]",
                      )}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-espresso/15 bg-espresso/[0.04]">
                        {action.kind === "track" ? (
                          <span className="h-full w-full">
                            <CoverArt
                              theme={getArtist(action.track.artistId)!.theme}
                              title={action.label}
                              seed={action.id}
                            />
                          </span>
                        ) : (
                          <span style={{ color: action.accent }}>
                            {action.kind === "artist" ? (
                              <Mic2 className="h-4 w-4" />
                            ) : action.kind === "album" ? (
                              <Disc3 className="h-4 w-4" />
                            ) : (
                              <ListMusic className="h-4 w-4" />
                            )}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-bold text-espresso">
                          {action.label}
                        </span>
                        <span className="block truncate text-[10.5px] text-espresso/45">
                          {action.sub}
                        </span>
                      </span>
                      <span className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-espresso/30">
                        {action.kind === "track" ? "Play" : action.kind}
                      </span>
                    </button>
                  ))
                : null}

              <div>
                {!query.trim() ? (
                  <p className="px-2.5 pb-1.5 pt-2 text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-espresso/30">
                    Jump to
                  </p>
                ) : quicks.length ? (
                  <p className="px-2.5 pb-1.5 pt-3 text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-espresso/30">
                    Pages
                  </p>
                ) : null}
                {quicks.map((link, index) => {
                  const displayIndex = query.trim() ? actions.length + index : index;
                  return (
                    <button
                      key={link.href}
                      type="button"
                      onMouseEnter={() => setActive(displayIndex)}
                      onClick={() => {
                        onOpenChange(false);
                        router.push(link.href);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-[4px] px-2.5 py-2 text-left transition-colors",
                        active === displayIndex ? "bg-lime/70" : "hover:bg-espresso/[0.04]",
                      )}
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-espresso/12 bg-espresso/[0.04] text-espresso/50">
                        <Music2 className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-bold text-espresso">
                          {link.label}
                        </span>
                        <span className="block truncate text-[10.5px] text-espresso/40">
                          {link.sub}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-[10px] text-espresso/25">
                        ↵
                      </span>
                    </button>
                  );
                })}
              </div>

              {!query.trim() ? (
                <div className="mt-2 border-t border-espresso/10 px-2.5 pb-1 pt-3">
                  <p className="mb-2 text-[8.5px] font-extrabold uppercase tracking-[0.2em] text-espresso/30">
                    Try
                  </p>
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {["Ayo Kéyé", "afro-fusion", "dream pop", "underground", "neo-soul"].map(
                      (term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="press rounded-[4px] border border-espresso/15 px-2.5 py-1 text-[10.5px] font-bold text-espresso/50 hover:border-espresso/40 hover:text-espresso"
                        >
                          {term}
                        </button>
                      ),
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between border-t border-espresso/12 px-4 py-2.5">
              <div className="flex items-center gap-3 text-[9.5px] text-espresso/35">
                <span className="flex items-center gap-1">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <Kbd>↵</Kbd>
                  open
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-[9.5px] text-espresso/30">
                <Sparkles className="h-3 w-3 text-clay" />
                Happychordz search
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
