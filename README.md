# Happychordz

**Feel the music. Live the moment.**

Happychordz is a premium, social-first music discovery front-end: an editorial catalogue, a working player, mood matching, and live listening rooms, wrapped in a distinctive midnight-and-neon visual system.

This repository contains the complete phase-one product experience. It is intentionally front-end first: the catalogue is demo data, playback uses original generated audio, and personal state persists locally. The PostgreSQL/Supabase data model is included and documented for phase two, but no backend calls are made yet.

---

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run typecheck   # TypeScript, no emit
npm run build       # production build
npm run start       # serve the production build
```

Node 20+ is recommended (built and verified on Next.js 16.5.1 / React 19.3.1).

### Static site

The entire website can also be exported as a plain static site whose entry point is `out/index.html`:

```bash
npm run build:static     # exports to out/ (does not touch .next or the normal build)
npm run preview:static   # serves out/ on http://localhost:3010
```

`build:static` sets `STATIC_EXPORT=1`, which switches `next.config.ts` to `output: "export"` with trailing slashes and a separate build directory. The normal `npm run build` / `npm start` flow is unchanged. After the export the build flattens Next's segment payload folders so `next/link` prefetching and client-side navigation work on any static host.

Upload the contents of `out/` to Netlify, Cloudflare Pages, GitHub Pages, S3 + CloudFront, nginx, or any other static host. Query-string views (`/explore?view=charts`, `/search?q=...`, `/moodmatch?mood=...`) hydrate on the client, and every dynamic route is pre-rendered through `generateStaticParams`.

Static hosting keeps all client-side features (library/player persistence, room playback via `BroadcastChannel`, social demo state in `localStorage`). Cross-device realtime sync, authentication and licensed streaming still require the Supabase/music-provider setup described below.

### GitHub Pages

This repository deploys itself. `.github/workflows/pages.yml` builds the static export on every push to `main` and publishes `out/` to:

```
https://preyeamasoma.github.io/happychordz/
```

Because a project site lives under `/<repo>/`, the workflow builds with `NEXT_PUBLIC_BASE_PATH=/happychordz`. That value becomes `basePath` in `next.config.ts` and also prefixes the public audio files in `src/lib/data.ts` — the home of the player. Without it, routes would resolve but the audio requests would 404.

To preview the prefixed build locally:

```powershell
$env:NEXT_PUBLIC_BASE_PATH="/happychordz"
$env:STATIC_BASE_PATH="/happychordz"
npm run build:static
npm run preview:static   # http://localhost:3010/happychordz/
```

Leave both variables unset for the root-served build (`npm run build:static` → `http://localhost:3010/`). Refresh on any nested URL, the custom 404 page and the flattened RSC payloads all work on Pages.

---

## What is here

| Route | Experience |
| --- | --- |
| `/` | Editorial discover homepage: greeting, featured drop, continue listening, trending, underground radar, moods, African music feature, new releases, artists, mixes and genres |
| `/explore` | Edit, chart, new-release and genre views; scene spotlight; genre shelves |
| `/search` | Live catalogue search with tabs, trending searches and mood shortcuts |
| `/library` | Liked songs, recents, followed artists, saved playlists, taste profile |
| `/playlists` | Editorial mix index and crate dig |
| `/playlists/[id]` | Playlist hero, sequenced tracklist, sleeve notes, related mixes |
| `/artists` | Roster, cover story, ones to watch, most followed |
| `/artists/[id]` | Artist hero, top tracks, deep cuts, discography, related artists |
| `/albums/[id]` | Sleeve/vinyl hero, tracklist, credits, related records |
| `/moodmatch` | Interactive multi-mood scoring and a generated listening sequence |
| `/social` | Live vibe rooms and room principles |
| `/social/[id]` | Joined-room playback, synced queue, local chat, listener list |
| `/profile` | Listener identity, taste bars, recent activity, Happychordz+ waitlist |
| `/not-found` | On-brand 404 |

Every navigation destination resolves. Every visible control is wired: transport, seek, volume, shuffle, repeat, queue, like, follow, save playlist, search, mood scoring, room join/chat, share/copy, and the membership waitlist.

### Persistent player

The player lives above the app shell and continues across route changes. It supports:

- play/pause, previous/next, seek, elapsed/remaining time
- volume and mute
- shuffle and repeat (off / all / one)
- queue panel, queue jumps, and removal
- like/unlike
- media session metadata and keyboard controls
- a full-screen now-playing view on mobile and desktop

### Local state

`LibraryProvider` stores likes, follows, saved playlists and recently played in `localStorage`. `PlayerProvider` persists volume, shuffle and repeat preferences. Nothing is sent to a server.

---

## Design system

The identity is deliberately art-directed rather than dashboard-default.

**Palette**

| Token | Hex | Use |
| --- | --- | --- |
| Midnight Ink | `#171426` | Canvas and depth |
| Electric Coral | `#FF6B6B` | Heat, live states |
| Candy Pink | `#FF6B9D` | Editorial accents |
| Electric Violet | `#8B7CFF` | Discovery, focus |
| Lime Pop | `#C4F36B` | Primary action and energy |
| Aqua Pulse | `#35D6C5` | Verified, artist, utility |
| Golden Hour | `#FFC857` | Feature stories, warmth |
| Cloud Cream | `#FFF9F0` | Type and paper |

**Type**

- Display: Space Grotesk
- UI/body: Plus Jakarta Sans
- Editorial scale uses tight tracking and oversized headlines; utility text uses uppercase microtype with wide tracking.

**Surfaces and motion**

- Rounded but controlled radii, hairline cream borders, and restrained glass only where it aids legibility.
- A deterministic SVG sleeve system generates all album and artist artwork from eight motifs: orb, rings, grid, waves, type, arc, bloom, stripes. There are no remote image dependencies and no broken artwork.
- Motion is handled with Framer Motion for page reveals and transitions, with reduced-motion support in CSS.

---

## Architecture

```
src/
  app/                 route segments, metadata, loading/error/404
  components/
    art/               generative sleeve, portrait and vinyl system
    cards/             album, artist, playlist, genre, room, track cards
    home/              homepage editorial sections
    library/           library client experience
    moodmatch/         scoring engine and interface
    player/            sliders and player primitives
    profile/           profile client experience
    providers/         player, library, toast and app providers
    search/            live search client
    shell/             sidebar, top bar, player bar, queue, palette, overlays
    social/            room client experience
    ui/                shared actions, headers, scrollers, reveals
  lib/
    color.ts           deterministic hashing/noise/colour helpers
    data.ts            typed catalogue, selectors, durations
    utils.ts           class utilities
scripts/
  generate-audio.mjs   original instrumental bed generator
prisma/
  schema.prisma        phase-two PostgreSQL model
public/audio/          generated MP3 beds (12 tracks)
```

### Audio and attribution

All audio in `public/audio/` is original, generated material created for this project by `scripts/generate-audio.mjs`. The script builds additive-synth instrumental beds, applies a simple reverb, and encodes the result to 56 kbps MP3. No third-party recordings, samples or stock tracks are used.

Track durations in `src/lib/data.ts` mirror the generated files exactly. If you regenerate audio, update those `AUDIO` durations in the same change.

```bash
node scripts/generate-audio.mjs
```

The twelve beds are shared across the fictional catalogue; a track maps onto one of the beds while presenting its own metadata. This is deliberate demo behaviour, not a claim of twelve unique recordings.

---

## Phase two: backend

The app is ready for Supabase/PostgreSQL/Prisma but does not call it yet. The included schema models:

- users and listener profiles
- artists, albums and tracks
- playlists and ordered playlist tracks
- likes, follows, saved playlists and listening history
- moods/tags
- rooms, members and messages

To connect it:

1. Copy `.env.example` to `.env.local` and add Supabase/Postgres credentials.
2. Provision a PostgreSQL database and run `npx prisma migrate dev` (or `npm run db:push` for a prototype).
3. Implement auth, server actions/route handlers and storage uploads.
4. Replace the selector functions in `src/lib/data.ts` with database queries while keeping the component contracts stable.
5. Move `LibraryProvider` persistence from `localStorage` to the authenticated user.
6. Add Supabase Realtime channels for room presence and chat, and a signed-audio/streaming provider for production playback.

`prisma generate` and database scripts are not run automatically in this phase; the UI must keep working without a database.

---

## Scope notes

- The catalogue, listener profiles, counts and rooms are fictional demo content.
- Profile identity is fixed demo data (`Ada Okafor`); the waitlist and share actions are local-only in this phase.
- Room chat is local to the browser — no other listeners receive messages yet.
- Mobile search uses the same live catalogue; the top-bar search opens the command palette.
- Supabase auth, PostgreSQL persistence, audio licensing/streaming and realtime presence remain phase-two work.

## Verification

Verified in production mode:

- `npm run typecheck` passes
- `npm run build` passes
- 47 unique internal pages crawled with no broken links or dead `#` links
- every app route returns 200; unknown routes return 404
- 390px and 1600px layouts have no horizontal overflow
- no console warnings or exceptions across all screens
- all twelve audio beds load with valid metadata and durations matching `AUDIO`
- 14/14 interaction checks pass: playback, pause, like, queue, full player, search filtering, search tabs, MoodMatch, room join/chat, waitlist and persisted library
