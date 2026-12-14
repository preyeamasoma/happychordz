"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { getArtist, getTrack, type Room, type Track } from "@/lib/data";
import {
  DRIFT_TOLERANCE_MS,
  positionWithin,
  playbackPosition,
  selectRoomTransport,
  type PlaybackState,
  type RoomChatMessage,
  type RoomEvent,
  type RoomParticipant,
  type RoomReaction,
  type RoomSuggestion,
  type RoomTransport,
} from "@/lib/rooms/transport";

/* A single shared clock for every room component.
 *
 * The snapshot MUST be cached: returning `Date.now()` from getSnapshot would
 * hand React a new value on every check and spin into an infinite re-render.
 * A module-level interval updates the cache and notifies subscribers twice a
 * second instead. */
let clockNow = 0;
const clockSubscribers = new Set<() => void>();
let clockTimer: number | null = null;

function tickClock() {
  clockNow = Date.now();
  for (const subscriber of clockSubscribers) subscriber();
}

function subscribeClock(callback: () => void) {
  clockSubscribers.add(callback);
  if (clockSubscribers.size === 1) {
    clockNow = Date.now();
    clockTimer = window.setInterval(tickClock, 250);
  }
  return () => {
    clockSubscribers.delete(callback);
    if (clockSubscribers.size === 0 && clockTimer !== null) {
      window.clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}
const readClock = () => clockNow;
const readServerClock = () => 0;

const LISTENERS = [
  { name: "Mina Park", tone: "#CB7087" },
  { name: "Tobi Ade", tone: "#92745B" },
  { name: "Lena O.", tone: "#4F6039" },
  { name: "Kofi Mensah", tone: "#B98241" },
  { name: "Sade B.", tone: "#AC5A72" },
  { name: "Ada Nwosu", tone: "#5C6B4A" },
];

const CLOCK_AUTHOR = "room-clock";

function durationMs(trackId: string | undefined) {
  const track = trackId ? getTrack(trackId) : undefined;
  return Math.max(1, track?.durationSec ?? 210) * 1000;
}

function queueDurations(queueIds: string[]) {
  return queueIds.map((id) => durationMs(id));
}

/** Where the shared clock is right now across the seeded queue. */
function seedFromClock(room: Room): PlaybackState {
  const durations = queueDurations(room.queueIds);
  const cycle = durations.reduce((sum, value) => sum + value, 0) || 1;
  const started = Date.parse(room.startedAt);
  const elapsed = Number.isFinite(started) ? Math.max(0, Date.now() - started) % cycle : 0;

  let acc = 0;
  let index = 0;
  for (let i = 0; i < durations.length; i += 1) {
    if (elapsed < acc + durations[i]) {
      index = i;
      break;
    }
    acc += durations[i];
  }

  return {
    trackId: room.queueIds[index] ?? room.nowPlayingId,
    positionMs: elapsed - acc,
    startedAt: Date.now(),
    rate: 1,
    isPlaying: true,
    revision: 0,
    updatedBy: CLOCK_AUTHOR,
    updatedAt: Date.now(),
  };
}

function seedMessages(room: Room): RoomChatMessage[] {
  const host = getArtist(room.hostId);
  const base = Date.parse(room.startedAt);
  const at = (offset: number) => (Number.isFinite(base) ? base + offset : 0);
  return [
    {
      id: `${room.id}-host`,
      authorId: room.hostId,
      author: host?.name ?? "Host",
      text: room.topic,
      at: at(20_000),
      role: "host",
      tone: host?.accent ?? "#B98241",
    },
    {
      id: `${room.id}-mina`,
      authorId: "mina",
      author: "Mina Park",
      text: "That transition just rearranged my evening.",
      at: at(95_000),
      role: "listener",
      tone: "#CB7087",
    },
    {
      id: `${room.id}-kofi`,
      authorId: "kofi",
      author: "Kofi Mensah",
      text: "Who has the ID on this bassline? It is doing something to me.",
      at: at(180_000),
      role: "guest",
      tone: "#B98241",
    },
  ];
}

function seedParticipants(room: Room): RoomParticipant[] {
  const host = getArtist(room.hostId);
  const joinedAt = Number.isFinite(Date.parse(room.startedAt)) ? Date.parse(room.startedAt) : 0;
  return [
    {
      id: room.hostId,
      name: host?.name ?? "Host",
      role: "host",
      tone: host?.accent ?? "#B98241",
      joinedAt,
    },
    ...LISTENERS.slice(0, 5).map((listener, index) => ({
      id: `seed-${index}`,
      name: listener.name,
      role: "listener" as const,
      tone: listener.tone,
      joinedAt: joinedAt + (index + 1) * 30_000,
    })),
  ];
}

export type RoomSession = ReturnType<typeof useRoomSession>;

/**
 * The living state of one room.
 *
 * Everything here is real for the local adapter: open the room in two tabs,
 * and playback, queue, chat, reactions and presence travel between them.
 */
export function useRoomSession(room: Room) {
  const [transport, setTransport] = useState<{
    kind: RoomTransport["kind"];
    available: boolean;
    note: string;
    clientId: string;
  }>({ kind: "local", available: true, note: "Connecting the booth…", clientId: "" });

  const transportRef = useRef<RoomTransport | null>(null);
  const [playback, setPlayback] = useState<PlaybackState>(() => ({
    trackId: room.nowPlayingId,
    positionMs: 0,
    startedAt: 0,
    rate: 1,
    isPlaying: false,
    revision: 0,
    updatedBy: CLOCK_AUTHOR,
    updatedAt: 0,
  }));
  const [queueIds, setQueueIds] = useState<string[]>(room.queueIds);
  const [messages, setMessages] = useState<RoomChatMessage[]>(() => seedMessages(room));
  const [participants, setParticipants] = useState<RoomParticipant[]>(() =>
    seedParticipants(room),
  );
  const [suggestions, setSuggestions] = useState<RoomSuggestion[]>([]);
  const [reactions, setReactions] = useState<RoomReaction[]>([]);
  const [joined, setJoined] = useState(false);
  const [following, setFollowing] = useState(false);

  const now = useSyncExternalStore(subscribeClock, readClock, readServerClock);

  const stateRef = useRef({ playback, queueIds, messages });
  stateRef.current = { playback, queueIds, messages };

  const self = useMemo(
    () => ({
      id: transport.clientId || "self",
      name: "Ada Okafor",
      role: "listener" as const,
      tone: "#CB7087",
      joinedAt: Date.now(),
    }),
    [transport.clientId],
  );
  const selfRef = useRef(self);
  selfRef.current = self;

  const currentTrack = getTrack(playback.trackId) ?? getTrack(room.nowPlayingId) ?? null;
  const currentDuration = durationMs(playback.trackId);
  const queueTracks = useMemo(
    () =>
      queueIds
        .map((id) => getTrack(id))
        .filter((track): track is Track => Boolean(track)),
    [queueIds],
  );

  const currentPositionMs = now
    ? Math.min(
        playback.isPlaying
          ? positionWithin(playback, currentDuration, now)
          : playback.positionMs,
        currentDuration,
      )
    : 0;

  /* ---------------------------------------------------------------- */
  /*  Transport lifecycle                                             */
  /* ---------------------------------------------------------------- */
  useEffect(() => {
    const next = selectRoomTransport(room.id);
    transportRef.current = next;
    setTransport({
      kind: next.kind,
      available: next.available,
      note: next.note,
      clientId: next.clientId,
    });

    const selfInfo: RoomParticipant = { ...selfRef.current, id: next.clientId };

    const handle = (event: RoomEvent) => {
      switch (event.kind) {
        case "hello": {
          next.send({
            kind: "presence",
            participant: selfInfo,
          });
          const snap = stateRef.current;
          next.send({
            kind: "snapshot",
            clientId: next.clientId,
            playback: snap.playback,
            queueIds: snap.queueIds,
            messages: snap.messages.slice(-40),
          });
          break;
        }
        case "snapshot-request": {
          const snap = stateRef.current;
          next.send({
            kind: "snapshot",
            clientId: next.clientId,
            playback: snap.playback,
            queueIds: snap.queueIds,
            messages: snap.messages.slice(-40),
          });
          break;
        }
        case "snapshot": {
          setPlayback((prev) => {
            if (event.playback.revision < prev.revision) return prev;
            const distance = Math.abs(
              positionWithin(prev, durationMs(prev.trackId), Date.now()) -
                positionWithin(event.playback, durationMs(event.playback.trackId), Date.now()),
            );
            if (
              event.playback.revision > prev.revision ||
              prev.trackId !== event.playback.trackId ||
              distance > DRIFT_TOLERANCE_MS
            ) {
              return event.playback;
            }
            return prev;
          });
          setQueueIds((prev) => (event.queueIds.length ? event.queueIds : prev));
          setMessages((prev) => {
            const seen = new Set(prev.map((message) => message.id));
            const fresh = event.messages.filter((message) => !seen.has(message.id));
            return fresh.length ? [...prev, ...fresh].slice(-80) : prev;
          });
          break;
        }
        case "playback": {
          setPlayback((prev) => {
            if (event.playback.revision < prev.revision) return prev;
            const distance = Math.abs(
              positionWithin(prev, durationMs(prev.trackId), Date.now()) -
                positionWithin(event.playback, durationMs(event.playback.trackId), Date.now()),
            );
            if (
              event.playback.revision > prev.revision ||
              prev.trackId !== event.playback.trackId ||
              distance > DRIFT_TOLERANCE_MS
            ) {
              return event.playback;
            }
            return prev;
          });
          break;
        }
        case "queue":
          setQueueIds(event.queueIds);
          break;
        case "chat":
          setMessages((prev) =>
            prev.some((message) => message.id === event.message.id)
              ? prev
              : [...prev, event.message].slice(-80),
          );
          break;
        case "reaction": {
          const reaction = event.reaction;
          setReactions((prev) => [...prev.slice(-15), reaction]);
          window.setTimeout(() => {
            setReactions((prev) => prev.filter((item) => item.id !== reaction.id));
          }, 2600);
          break;
        }
        case "suggestion":
          setSuggestions((prev) =>
            prev.some((item) => item.id === event.suggestion.id)
              ? prev
              : [...prev, event.suggestion].slice(-12),
          );
          break;
        case "presence":
          setParticipants((prev) =>
            prev.some((item) => item.id === event.participant.id)
              ? prev
              : [...prev, event.participant],
          );
          break;
        case "leave":
          setParticipants((prev) => prev.filter((item) => item.id !== event.clientId));
          break;
      }
    };

    const unsubscribe = next.subscribe(handle);
    next.send({ kind: "hello", clientId: next.clientId, at: Date.now() });
    next.send({ kind: "presence", participant: selfInfo });

    const requestSnapshot = () => {
      if (document.visibilityState === "visible") {
        next.send({ kind: "snapshot-request", clientId: next.clientId });
      }
    };
    window.addEventListener("focus", requestSnapshot);
    document.addEventListener("visibilitychange", requestSnapshot);

    return () => {
      window.removeEventListener("focus", requestSnapshot);
      document.removeEventListener("visibilitychange", requestSnapshot);
      next.send({ kind: "leave", clientId: next.clientId });
      unsubscribe();
      next.close();
      transportRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id]);

  /* Seed the shared clock once we are on the client. */
  useEffect(() => {
    setPlayback(seedFromClock(room));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.id]);

  /* Prevent hydration mismatch: preview state starts paused at 0. */

  const anchor = useCallback(
    (overrides: Partial<PlaybackState> = {}): PlaybackState => {
      const prev = stateRef.current.playback;
      const at = Date.now();
      const position =
        overrides.positionMs ??
        (prev.isPlaying ? positionWithin(prev, durationMs(prev.trackId), at) : prev.positionMs);
      return {
        ...prev,
        positionMs: position,
        startedAt: at,
        updatedAt: at,
        revision: prev.revision + 1,
        updatedBy: transportRef.current?.clientId ?? "self",
        ...overrides,
      };
    },
    [],
  );

  const commit = useCallback((next: PlaybackState) => {
    setPlayback(next);
    transportRef.current?.send({ kind: "playback", playback: next });
  }, []);

  const play = useCallback(() => {
    setFollowing(true);
    commit(anchor({ isPlaying: true }));
  }, [anchor, commit]);

  const pause = useCallback(() => {
    setFollowing(false);
    commit(anchor({ isPlaying: false }));
  }, [anchor, commit]);

  const togglePlayback = useCallback(() => {
    if (stateRef.current.playback.isPlaying) pause();
    else play();
  }, [pause, play]);

  const seek = useCallback(
    (positionMs: number) => {
      const safe = Math.min(Math.max(positionMs, 0), durationMs(stateRef.current.playback.trackId));
      commit(anchor({ positionMs: safe }));
    },
    [anchor, commit],
  );

  const goToTrack = useCallback(
    (trackId: string, positionMs = 0) => {
      if (!queueIds.includes(trackId)) return;
      commit(anchor({ trackId, positionMs, isPlaying: stateRef.current.playback.isPlaying }));
    },
    [anchor, commit, queueIds],
  );

  const skip = useCallback(
    (direction: 1 | -1) => {
      const list = stateRef.current.queueIds;
      const index = Math.max(0, list.indexOf(stateRef.current.playback.trackId));
      const nextIndex = (index + direction + list.length) % list.length;
      goToTrack(list[nextIndex], 0);
    },
    [goToTrack],
  );

  /* Auto-advance the shared clock when a track runs out. */
  const advanceKey = useRef<string>("");
  useEffect(() => {
    if (!now || !playback.isPlaying) return;
    const raw = playbackPosition(playback, now) - durationMs(playback.trackId);
    if (raw < 0) return;
    const key = `${playback.trackId}:${playback.revision}`;
    if (advanceKey.current === key) return;
    advanceKey.current = key;
    const list = stateRef.current.queueIds;
    const index = Math.max(0, list.indexOf(playback.trackId));
    const nextId = list[(index + 1) % list.length];
    const next = anchor({ trackId: nextId, positionMs: Math.max(0, raw) });
    commit(next);
  }, [now, playback, anchor, commit]);

  const sendChat = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const message: RoomChatMessage = {
        id: `${transportRef.current?.clientId ?? "self"}-${Date.now()}`,
        authorId: "self",
        author: "Ada Okafor",
        text: trimmed.slice(0, 240),
        at: Date.now(),
        role: "listener",
        tone: "#CB7087",
      };
      setMessages((prev) => [...prev, message].slice(-80));
      transportRef.current?.send({ kind: "chat", message });
    },
    [],
  );

  const react = useCallback((emoji: string) => {
    const reaction: RoomReaction = {
      id: `${transportRef.current?.clientId ?? "self"}-${Date.now()}`,
      emoji,
      author: "Ada Okafor",
      at: Date.now(),
    };
    setReactions((prev) => [...prev.slice(-15), reaction]);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((item) => item.id !== reaction.id));
    }, 2600);
    transportRef.current?.send({ kind: "reaction", reaction });
  }, []);

  const suggest = useCallback((track: Track) => {
    const suggestion: RoomSuggestion = {
      id: `${transportRef.current?.clientId ?? "self"}-${track.id}-${Date.now()}`,
      trackId: track.id,
      author: "Ada Okafor",
      at: Date.now(),
    };
    setSuggestions((prev) =>
      prev.some((item) => item.trackId === track.id && item.author === "Ada Okafor")
        ? prev
        : [...prev, suggestion].slice(-12),
    );
    transportRef.current?.send({ kind: "suggestion", suggestion });
  }, []);

  const promote = useCallback(
    (trackId: string) => {
      if (queueIds.includes(trackId)) return;
      const nextQueue = [...queueIds, trackId];
      setQueueIds(nextQueue);
      const active = transportRef.current;
      if (active) {
        active.send({ kind: "queue", queueIds: nextQueue, clientId: active.clientId });
      }
    },
    [queueIds],
  );

  const join = useCallback(() => {
    setJoined(true);
    if (transportRef.current) {
      transportRef.current.send({ kind: "presence", participant: { ...self, joinedAt: Date.now() } });
    }
  }, [self]);

  const leave = useCallback(() => {
    setJoined(false);
    setFollowing(false);
    if (transportRef.current) {
      transportRef.current.send({ kind: "leave", clientId: transportRef.current.clientId });
    }
  }, []);

  return {
    room,
    transport,
    playback,
    currentTrack,
    currentDuration,
    currentPositionMs,
    queueIds,
    queueTracks,
    messages,
    participants,
    suggestions,
    reactions,
    joined,
    following,
    hydrated: now > 0,
    self,
    play,
    pause,
    togglePlayback,
    seek,
    skip,
    goToTrack,
    sendChat,
    react,
    suggest,
    promote,
    join,
    leave,
    setFollowing,
  };
}
