/**
 * VibeRooms transport
 * ------------------------------------------------------------------
 * One interface, two adapters.
 *
 *  • `createLocalRoomTransport` is the REAL adapter shipped today: it uses
 *    `BroadcastChannel`, which genuinely synchronises playback, chat, queue
 *    and presence between every open tab of this origin. Open the same room
 *    in two tabs and press play in one — the other follows.
 *
 *  • `createSupabaseRoomTransport` is the production scaffold. It is only
 *    selected when `NEXT_PUBLIC_HAPPYCHORDZ_TRANSPORT=supabase` and the
 *    Supabase credentials are present, and it reports `available: false`
 *    until the Realtime table/publication is wired. Nothing pretends to be
 *    connected.
 *
 * Playback is never polled: a state is an anchor (position + wall-clock
 * timestamp) and the live position is *computed* from the clock. That is
 * what makes late joiners and reconnects land on the same second.
 */

export type PlaybackState = {
  trackId: string;
  /** Position of the anchor, in ms. */
  positionMs: number;
  /** Epoch ms when `positionMs` was true. */
  startedAt: number;
  /** Playback rate; 1 for normal playback. */
  rate: number;
  isPlaying: boolean;
  /** Monotonic host revision — higher wins. */
  revision: number;
  updatedBy: string;
  updatedAt: number;
};

export type RoomChatMessage = {
  id: string;
  authorId: string;
  author: string;
  text: string;
  at: number;
  role: "host" | "listener" | "guest";
  tone: string;
};

export type RoomParticipant = {
  id: string;
  name: string;
  role: "host" | "cohost" | "listener";
  tone: string;
  joinedAt: number;
};

export type RoomSuggestion = {
  id: string;
  trackId: string;
  author: string;
  at: number;
};

export type RoomReaction = {
  id: string;
  emoji: string;
  author: string;
  at: number;
};

export type RoomEvent =
  | { kind: "hello"; clientId: string; at: number }
  | { kind: "leave"; clientId: string }
  | { kind: "snapshot-request"; clientId: string }
  | {
      kind: "snapshot";
      clientId: string;
      playback: PlaybackState;
      queueIds: string[];
      messages: RoomChatMessage[];
    }
  | { kind: "playback"; playback: PlaybackState }
  | { kind: "queue"; queueIds: string[]; clientId: string }
  | { kind: "chat"; message: RoomChatMessage }
  | { kind: "reaction"; reaction: RoomReaction }
  | { kind: "suggestion"; suggestion: RoomSuggestion }
  | { kind: "presence"; participant: RoomParticipant };

export interface RoomTransport {
  readonly kind: "local" | "supabase";
  readonly clientId: string;
  /** Whether this transport can actually carry events right now. */
  readonly available: boolean;
  /** Human-readable explanation, shown in the room UI. */
  readonly note: string;
  send(event: RoomEvent): void;
  subscribe(handler: (event: RoomEvent) => void): () => void;
  close(): void;
}

/* ------------------------------------------------------------------ */
/*  Clock maths                                                        */
/* ------------------------------------------------------------------ */

export const DRIFT_TOLERANCE_MS = 250;

/** Linear playback position at wall-clock `now`. */
export function playbackPosition(state: PlaybackState, now = Date.now()): number {
  if (!state.isPlaying) return state.positionMs;
  return state.positionMs + Math.max(0, now - state.startedAt) * state.rate;
}

/** Position wrapped inside a track of `durationMs` (handles a paused tail). */
export function positionWithin(
  state: PlaybackState,
  durationMs: number,
  now = Date.now(),
): number {
  const raw = playbackPosition(state, now);
  if (durationMs <= 0) return Math.max(0, raw);
  return ((raw % durationMs) + durationMs) % durationMs;
}

/** Absolute drift between two states, in ms. */
export function driftBetween(
  a: PlaybackState,
  b: PlaybackState,
  durationMs: number,
  now = Date.now(),
): number {
  if (a.trackId !== b.trackId) return Number.POSITIVE_INFINITY;
  return Math.abs(positionWithin(a, durationMs, now) - positionWithin(b, durationMs, now));
}

/* ------------------------------------------------------------------ */
/*  Local adapter — real cross-tab sync                                */
/* ------------------------------------------------------------------ */

const CHANNEL_PREFIX = "happychordz:room:";

export function createLocalRoomTransport(roomId: string): RoomTransport {
  const clientId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `client-${Math.random().toString(36).slice(2)}`;

  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return {
      kind: "local",
      clientId,
      available: false,
      note: "This browser cannot broadcast between tabs. Playback stays on this page.",
      send() {},
      subscribe() {
        return () => {};
      },
      close() {},
    };
  }

  const channel = new BroadcastChannel(`${CHANNEL_PREFIX}${roomId}`);
  const handlers = new Set<(event: RoomEvent) => void>();

  channel.onmessage = (message: MessageEvent<RoomEvent>) => {
    const event = message.data;
    if (!event || typeof event !== "object") return;
    for (const handler of handlers) handler(event);
  };

  return {
    kind: "local",
    clientId,
    available: true,
    note: "Local booth — playback, chat and queue are synced live across every tab of this browser.",
    send(event) {
      try {
        channel.postMessage(event);
      } catch {
        /* a closed channel should never crash the room */
      }
    },
    subscribe(handler) {
      handlers.add(handler);
      return () => {
        handlers.delete(handler);
      };
    },
    close() {
      handlers.clear();
      channel.close();
    },
  };
}

/* ------------------------------------------------------------------ */
/*  Supabase adapter — production scaffold                             */
/* ------------------------------------------------------------------ */

/**
 * Selected only when the app is explicitly configured for a backend.
 *
 * Expected schema (see `prisma/schema.prisma` and `docs/ROOMS.md`):
 *   room_events(id, room_id, kind, payload jsonb, created_at)
 * with Realtime enabled for INSERT on `room_events`.
 *
 * The adapter deliberately does NOT fake a connection: with `available:
 * false` the room falls back to the local clock and tells the listener so.
 */
export function createSupabaseRoomTransport(roomId: string): RoomTransport {
  const clientId = `supabase-${roomId}`;
  const note =
    "Supabase adapter scaffold is not wired yet. Set NEXT_PUBLIC_SUPABASE_URL / ANON_KEY, enable Realtime on room_events, then replace the send/subscribe bodies in src/lib/rooms/transport.ts.";

  return {
    kind: "supabase",
    clientId,
    available: false,
    note,
    send() {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[VibeRooms] ${note}`);
      }
    },
    subscribe() {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[VibeRooms] ${note}`);
      }
      return () => {};
    },
    close() {},
  };
}

/** Pick the best transport available in this environment. */
export function selectRoomTransport(roomId: string): RoomTransport {
  const requested = process.env.NEXT_PUBLIC_HAPPYCHORDZ_TRANSPORT;
  const hasBackend =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (requested === "supabase" && hasBackend) {
    return createSupabaseRoomTransport(roomId);
  }
  return createLocalRoomTransport(roomId);
}
