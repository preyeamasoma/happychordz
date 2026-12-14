"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AUDIO, featuredTrack, tracks as allTracks, type Track } from "@/lib/data";
import { useLibrary } from "./LibraryProvider";

export type RepeatMode = "off" | "all" | "one";

type PlayerContextValue = {
  current: Track | null;
  queue: Track[];
  index: number;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  queueOpen: boolean;
  playbackBroken: boolean;
  playTrack: (track: Track, list?: Track[]) => void;
  toggleTrack: (track: Track, list?: Track[]) => void;
  playCollection: (list: Track[], startIndex?: number) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setQueueOpen: (open: boolean) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  jumpTo: (index: number) => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}

const initialQueue: Track[] = [
  featuredTrack,
  ...allTracks.filter((track) => track.id !== featuredTrack.id).slice(0, 6),
];

const VOLUME_KEY = "happychordz.volume.v1";

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { pushRecent } = useLibrary();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedId = useRef<string | null>(null);

  const [queue, setQueue] = useState<Track[]>(initialQueue);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(featuredTrack.durationSec);
  const [volume, setVolumeState] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [queueOpen, setQueueOpen] = useState(false);
  const [playbackBroken, setPlaybackBroken] = useState(false);

  const current = queue[index] ?? null;

  const stateRef = useRef({ queue, index, shuffle, repeat, duration });
  stateRef.current = { queue, index, shuffle, repeat, duration };

  const handleEnded = useCallback(() => {
    const snap = stateRef.current;
    const audio = audioRef.current;
    if (snap.repeat === "one") {
      if (audio) {
        audio.currentTime = 0;
        void audio.play().catch(() => setPlaybackBroken(true));
      }
      setProgress(0);
      return;
    }
    if (snap.shuffle && snap.queue.length > 1) {
      let nextIndex = snap.index;
      while (nextIndex === snap.index) {
        nextIndex = Math.floor(Math.random() * snap.queue.length);
      }
      setIndex(nextIndex);
      return;
    }
    if (snap.index < snap.queue.length - 1) {
      setIndex(snap.index + 1);
      return;
    }
    if (snap.repeat === "all") {
      setIndex(0);
      return;
    }
    setIsPlaying(false);
    setProgress(0);
  }, []);

  const endedRef = useRef(handleEnded);
  endedRef.current = handleEnded;

  /* Load + transport ------------------------------------------------ */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    if (loadedId.current !== current.id) {
      loadedId.current = current.id;
      audio.src = AUDIO[current.audioKey].src;
      audio.load();
      setProgress(0);
      setDuration(current.durationSec);
      setPlaybackBroken(false);
    }
    if (isPlaying) {
      const promise = audio.play();
      if (promise) promise.catch(() => setPlaybackBroken(true));
    } else {
      audio.pause();
    }
  }, [current, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
    audio.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(VOLUME_KEY);
      if (stored) {
        const parsed = Number(stored);
        if (Number.isFinite(parsed)) setVolumeState(Math.min(1, Math.max(0, parsed)));
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOLUME_KEY, String(volume));
    } catch {
      /* ignore */
    }
  }, [volume]);

  /* Virtual transport if audio cannot decode/load ------------------- */
  useEffect(() => {
    if (!isPlaying || !playbackBroken) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + 1 >= stateRef.current.duration) {
          window.setTimeout(() => endedRef.current(), 0);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, playbackBroken]);

  /* Track ended + media session ------------------------------------ */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => endedRef.current();
    audio.addEventListener("ended", onEnded);
    return () => audio.removeEventListener("ended", onEnded);
  }, []);

  useEffect(() => {
    if (!current || typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const artistName = current.artistId;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.title,
      artist: artistName,
      album: current.albumId,
    });
    navigator.mediaSession.setActionHandler("play", () => setIsPlaying(true));
    navigator.mediaSession.setActionHandler("pause", () => setIsPlaying(false));
    navigator.mediaSession.setActionHandler("nexttrack", () => {
      setIndex((prev) => (prev + 1) % stateRef.current.queue.length);
    });
    navigator.mediaSession.setActionHandler("previoustrack", () => {
      setIndex((prev) =>
        prev - 1 < 0 ? stateRef.current.queue.length - 1 : prev - 1,
      );
    });
  }, [current]);

  /* Commands -------------------------------------------------------- */
  const playTrack = useCallback(
    (track: Track, list?: Track[]) => {
      const base = list && list.length ? list : queue;
      const exists = base.findIndex((item) => item.id === track.id);
      const nextQueue = exists >= 0 ? base : [...base, track];
      const nextIndex = exists >= 0 ? exists : nextQueue.length - 1;
      setQueue(nextQueue);
      setIndex(nextIndex);
      setIsPlaying(true);
      setProgress(0);
      pushRecent(track.id);
    },
    [queue, pushRecent],
  );

  const toggleTrack = useCallback(
    (track: Track, list?: Track[]) => {
      if (current?.id === track.id) {
        setIsPlaying((prev) => {
          if (!prev) pushRecent(track.id);
          return !prev;
        });
        return;
      }
      playTrack(track, list);
    },
    [current?.id, playTrack, pushRecent],
  );

  const playCollection = useCallback(
    (list: Track[], startIndex = 0) => {
      if (!list.length) return;
      const safeIndex = Math.min(Math.max(startIndex, 0), list.length - 1);
      setQueue(list);
      setIndex(safeIndex);
      setIsPlaying(true);
      setProgress(0);
      pushRecent(list[safeIndex].id);
    },
    [pushRecent],
  );

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
    if (current) pushRecent(current.id);
  }, [current, pushRecent]);

  const next = useCallback(() => {
    const snap = stateRef.current;
    if (!snap.queue.length) return;
    if (snap.shuffle && snap.queue.length > 1) {
      let nextIndex = snap.index;
      while (nextIndex === snap.index) {
        nextIndex = Math.floor(Math.random() * snap.queue.length);
      }
      setIndex(nextIndex);
      return;
    }
    setIndex((prev) => (prev + 1) % snap.queue.length);
  }, []);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setProgress(0);
      return;
    }
    setIndex((previous) =>
      previous - 1 < 0 ? Math.max(stateRef.current.queue.length - 1, 0) : previous - 1,
    );
  }, []);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    const safe = Math.min(Math.max(seconds, 0), stateRef.current.duration || 0);
    if (audio) {
      try {
        audio.currentTime = safe;
      } catch {
        /* ignore seek before metadata */
      }
    }
    setProgress(safe);
  }, []);

  const setVolume = useCallback((value: number) => {
    setVolumeState(Math.min(1, Math.max(0, value)));
    setMuted(false);
  }, []);

  const toggleMute = useCallback(() => setMuted((prev) => !prev), []);
  const toggleShuffle = useCallback(() => setShuffle((prev) => !prev), []);
  const cycleRepeat = useCallback(
    () =>
      setRepeat((prev) => (prev === "off" ? "all" : prev === "all" ? "one" : "off")),
    [],
  );

  const addToQueue = useCallback((track: Track) => {
    setQueue((prev) => (prev.some((item) => item.id === track.id) ? prev : [...prev, track]));
  }, []);

  const removeFromQueue = useCallback((removeIndex: number) => {
    setQueue((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== removeIndex);
    });
    setIndex((prev) => (removeIndex < prev ? prev - 1 : prev));
  }, []);

  const jumpTo = useCallback((target: number) => {
    setIndex(Math.max(0, target));
    setIsPlaying(true);
  }, []);

  /* Keyboard -------------------------------------------------------- */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        togglePlay();
      }
      if (event.key === "m" || event.key === "M") toggleMute();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, toggleMute]);

  const value = useMemo<PlayerContextValue>(
    () => ({
      current,
      queue,
      index,
      isPlaying,
      progress,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      queueOpen,
      playbackBroken,
      playTrack,
      toggleTrack,
      playCollection,
      togglePlay,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      setQueueOpen,
      addToQueue,
      removeFromQueue,
      jumpTo,
    }),
    [
      current,
      queue,
      index,
      isPlaying,
      progress,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      queueOpen,
      playbackBroken,
      playTrack,
      toggleTrack,
      playCollection,
      togglePlay,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      removeFromQueue,
      jumpTo,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(event) => setProgress(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const value = event.currentTarget.duration;
          if (Number.isFinite(value) && value > 0) setDuration(value);
        }}
        onPlaying={() => setPlaybackBroken(false)}
        onError={() => setPlaybackBroken(true)}
        aria-hidden="true"
        className="hidden"
      />
    </PlayerContext.Provider>
  );
}
