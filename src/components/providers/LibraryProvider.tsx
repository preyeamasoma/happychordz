"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { followedSeed, likedSeed, playlists, recentlyPlayedSeed } from "@/lib/data";

type LibraryState = {
  liked: string[];
  followed: string[];
  saved: string[];
  recents: string[];
};

type LibraryContextValue = LibraryState & {
  isLiked: (trackId: string) => boolean;
  toggleLike: (trackId: string) => boolean;
  isFollowing: (artistId: string) => boolean;
  toggleFollow: (artistId: string) => boolean;
  isSaved: (playlistId: string) => boolean;
  toggleSavePlaylist: (playlistId: string) => boolean;
  pushRecent: (trackId: string) => void;
};

const STORAGE_KEY = "happychordz.library.v1";

const initial: LibraryState = {
  liked: likedSeed,
  followed: followedSeed,
  saved: playlists.slice(0, 3).map((playlist) => playlist.id),
  recents: recentlyPlayedSeed,
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used inside LibraryProvider");
  return ctx;
}

const toggleIn = (list: string[], id: string) =>
  list.includes(id) ? list.filter((item) => item !== id) : [id, ...list];

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LibraryState>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<LibraryState>;
        setState((prev) => ({
          liked: Array.isArray(parsed.liked) ? parsed.liked : prev.liked,
          followed: Array.isArray(parsed.followed) ? parsed.followed : prev.followed,
          saved: Array.isArray(parsed.saved) ? parsed.saved : prev.saved,
          recents: Array.isArray(parsed.recents) ? parsed.recents : prev.recents,
        }));
      }
    } catch {
      /* storage unavailable — keep seeded library */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
  }, [state, hydrated]);

  const toggleLike = useCallback((trackId: string) => {
    let nextLiked = false;
    setState((prev) => {
      nextLiked = !prev.liked.includes(trackId);
      return { ...prev, liked: toggleIn(prev.liked, trackId) };
    });
    return nextLiked;
  }, []);

  const toggleFollow = useCallback((artistId: string) => {
    let following = false;
    setState((prev) => {
      following = !prev.followed.includes(artistId);
      return { ...prev, followed: toggleIn(prev.followed, artistId) };
    });
    return following;
  }, []);

  const toggleSavePlaylist = useCallback((playlistId: string) => {
    let saved = false;
    setState((prev) => {
      saved = !prev.saved.includes(playlistId);
      return { ...prev, saved: toggleIn(prev.saved, playlistId) };
    });
    return saved;
  }, []);

  const pushRecent = useCallback((trackId: string) => {
    setState((prev) => {
      if (prev.recents[0] === trackId) return prev;
      return { ...prev, recents: [trackId, ...prev.recents.filter((id) => id !== trackId)].slice(0, 12) };
    });
  }, []);

  const value = useMemo<LibraryContextValue>(
    () => ({
      ...state,
      isLiked: (trackId) => state.liked.includes(trackId),
      toggleLike,
      isFollowing: (artistId) => state.followed.includes(artistId),
      toggleFollow,
      isSaved: (playlistId) => state.saved.includes(playlistId),
      toggleSavePlaylist,
      pushRecent,
    }),
    [state, toggleLike, toggleFollow, toggleSavePlaylist, pushRecent],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
