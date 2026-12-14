# VibeRooms — synchronised listening booths

VibeRooms is the listening-room layer of Happychordz. A room has a host, a
cover, a genre, a visibility (`public` / `private`), a running order and one
**shared playback clock**. Every listener in the booth sees the same track at
the same second.

Nothing about that clock is simulated: playback state is stored as an *anchor*
(position in ms + wall-clock timestamp + revision) and the live position is
computed from the clock. That is what lets late joiners, hidden tabs and
reconnects all land on the same second without polling.

```
position(t) = anchor.positionMs + (t - anchor.startedAt) * anchor.rate   // while playing
position(t) = anchor.positionMs                                           // while paused
```

The UI recomputes that expression twice a second from a cached, shared clock
store (`useSyncExternalStore`). Incoming states are applied only when they are
newer (`revision >`) or when the computed drift exceeds `DRIFT_TOLERANCE_MS`
(250 ms).

## Files

| Path | Role |
| --- | --- |
| `src/lib/rooms/transport.ts` | `RoomTransport` interface, clock maths, local + Supabase adapters |
| `src/components/social/useRoomSession.ts` | Room state, transport lifecycle, commands, presence, chat, queue |
| `src/components/social/RoomView.tsx` | The booth UI (transport, queue, chat, roster, private gate) |
| `src/components/social/RoomLobby.tsx` | `/social` lobby, filters, featured booth |
| `src/components/cards/RoomCard.tsx` | Room card in the press style |
| `src/lib/data.ts` | `Room` type and seeded demo rooms |
| `prisma/schema.prisma` | `VibeRoom`, `RoomMember`, `RoomMessage` models |

## Transports

`selectRoomTransport(roomId)` picks an adapter at runtime:

### 1. Local — real cross-tab sync (default)

`createLocalRoomTransport` uses `BroadcastChannel` on
`happychordz:room:<roomId>`. It genuinely synchronises playback, queue, chat,
reactions, suggestions and presence between **every open tab of the same
origin**. To see it:

1. Open `/social/afro-house-rooftop` in two tabs.
2. Press play in one tab — the other follows.
3. Send a chat message or a reaction — it appears in both.

`available: true`, and the room banner says "Cross-tab booth · Synchronised".

Limitations: same browser only. Cross-device sync needs the Supabase adapter.

### 2. Supabase — production scaffold (not wired)

`createSupabaseRoomTransport` is intentionally honest: it reports
`available: false` and logs a setup note until the backend is configured. The
room then keeps running on the local clock and shows "Local only".

## Enabling cross-device sync

1. Create a Supabase project and set the environment variables:

   ```env
   NEXT_PUBLIC_HAPPYCHORDZ_TRANSPORT=supabase
   NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
   ```

2. Create the event table (SQL):

   ```sql
   create table public.room_events (
     id bigint generated always as identity primary key,
     room_id text not null,
     kind text not null,
     payload jsonb not null,
     client_id text,
     created_at timestamptz not null default now()
   );

   alter table public.room_events enable row level security;

   create policy "room members can read events"
     on public.room_events for select
     using (true);

   create policy "room members can write events"
     on public.room_events for insert
     with check (true);

   -- Realtime
   alter publication supabase_realtime add table public.room_events;
   ```

3. Implement `send` / `subscribe` in
   `src/lib/rooms/transport.ts`:

   - `send(event)` → `supabase.from("room_events").insert({ room_id, kind: event.kind, payload: event, client_id })`.
   - `subscribe(handler)` → `supabase.channel("room:<id>").on("postgres_changes", { event: "INSERT", schema: "public", table: "room_events", filter: `room_id=eq.${roomId}` }, ...).subscribe()`.
   - Return `available: true` and a note that matches reality.

The event union (`RoomEvent`) already covers everything the UI sends:
`hello`, `leave`, `snapshot-request`, `snapshot`, `playback`, `queue`, `chat`,
`reaction`, `suggestion`, `presence`. Persist `payload` verbatim so the wire
format stays stable.

> Do **not** flip `available` to `true` before events actually round-trip.
> The UI surfaces this flag to the listener; a fake "synchronised" badge is
> worse than an honest "local only".

## Data model (Prisma)

`prisma/schema.prisma` already models the durable side:

- `VibeRoom` — slug, title, description, scene, host, optional artist,
  `isLive`, `listenerCount`, theme, `startedAt`.
- `RoomMember` — `(roomId, userId)` with role `HOST | LISTENER`.
- `RoomMessage` — persisted chat.

Add these before production:

- `RoomPlaybackState` (or `room_events` as above) for the anchor: `roomId`,
  `trackId`, `positionMs`, `startedAt`, `rate`, `isPlaying`, `revision`,
  `updatedBy`.
- `RoomInvite` for rotating private-room codes.
- `RoomModerationLog` for reports and host actions.
- A row-level-security policy that only lets members read/write their room.

## Audio & licensing

Rooms never stream unlicensed music. The shared clock can run honestly with
silence while a licence or provider is missing. When a licensed provider is
configured, connect it behind the same adapter boundary:

- host playback events drive the shared anchor;
- each client maps the anchor position onto the provider's player;
- the client follows only when drift exceeds the tolerance.

Browser autoplay policy means local audio starts only when the listener presses
**Listen on this device**; the room clock itself has already been running.

## Checking it works

```
npm run typecheck
npm run build
npm start
```

Then open a room in two tabs and exercise play / pause / seek / skip / chat /
reaction / join / leave. The revision counter in the transport strip should
increment in both tabs and the position readout should stay within 250 ms.
