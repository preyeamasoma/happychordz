"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Clock3,
  Headphones,
  Lock,
  Radio,
  ShieldCheck,
  Users,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { RoomCard } from "@/components/cards/RoomCard";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { Avatar, Chip, Equalizer, RuleLabel, Stamp } from "@/components/ui/primitives";
import {
  artistTracks,
  formatCount,
  getArtist,
  getTrack,
  type Room,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type Visibility = "all" | "public" | "private";

export function RoomLobby({ rooms }: { rooms: Room[] }) {
  const [visibility, setVisibility] = useState<Visibility>("all");
  const [genre, setGenre] = useState("all");

  const featured = useMemo(
    () => rooms.find((room) => room.id === "afro-house-rooftop") ?? rooms[0],
    [rooms],
  );
  const genres = useMemo(
    () => Array.from(new Set(rooms.map((room) => room.genre))),
    [rooms],
  );

  const filtered = rooms.filter((room) => {
    if (visibility !== "all" && room.visibility !== visibility) return false;
    if (genre !== "all" && room.genre !== genre) return false;
    return true;
  });

  const liveCount = rooms.filter((room) => room.isLive).length;
  const listening = rooms.reduce((sum, room) => sum + room.listeners, 0);

  const featureHost = getArtist(featured.hostId);
  const featureTrack = getTrack(featured.nowPlayingId);
  const featureArtist = featureTrack ? getArtist(featureTrack.artistId) : null;
  const featureTracks = artistTracks(featured.hostId);

  return (
    <div className="space-y-10">
      {/* Masthead --------------------------------------------------- */}
      <header>
        <RuleLabel index="01">Vibe Rooms · The listening press</RuleLabel>
        <div className="mt-4 grid items-end gap-6 lg:grid-cols-[1.45fr_0.55fr]">
          <div>
            <h1 className="display text-[clamp(46px,8.4vw,96px)] leading-[0.84] text-espresso">
              Listen
              <br />
              <span className="text-rose">together.</span>
            </h1>
            <p className="lede mt-5 max-w-[520px]">
              Every booth runs on a shared clock. Same record, same second — then the chat opens.
              Pull up a chair, or open a booth of your own.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            <Stat label="Booths open" value={String(liveCount).padStart(2, "0")} />
            <Stat label="Listening now" value={formatCount(listening)} />
            <Stat label="Shared clock" value="< 1s" note="drift tolerance 250ms" />
          </div>
        </div>
      </header>

      {/* Ticker ----------------------------------------------------- */}
      <div className="mask-fade-r overflow-hidden border-y border-espresso/15 py-2">
        <div className="marquee gap-6">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-6 pr-6" aria-hidden={copy === 1}>
              {rooms.map((room) => (
                <span
                  key={`${copy}-${room.id}`}
                  className="flex shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-espresso/45"
                >
                  <span className="text-rose">Now</span>
                  {getTrack(room.nowPlayingId)?.title}
                  <span className="text-espresso/20">—</span>
                  {getArtist(room.hostId)?.name}
                  <span className="h-1 w-1 rounded-full bg-espresso/20" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Featured booth --------------------------------------------- */}
      <section className="room-dark relative overflow-hidden rounded-hero border-2 border-espresso/25 p-5 shadow-[10px_10px_0_-2px_rgba(36,26,27,0.18)] sm:p-8 lg:p-10">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[380px] w-[380px] rounded-full opacity-25 blur-[100px]"
          style={{ background: featured.theme.a }}
          aria-hidden="true"
        />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Stamp className="border-rose text-lime">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-lime" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
                </span>
                Featured booth
              </Stamp>
              <span className="folio text-[10px] text-paper/35">{featured.genre.replace("-", " ")}</span>
              <span className="h-1 w-1 rounded-full bg-paper/20" />
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-paper/40">
                {formatCount(featured.listeners)} listening
              </span>
            </div>

            <h2 className="display mt-3 text-[clamp(32px,5vw,58px)] leading-[0.92] text-paper">
              {featured.name}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-[11.5px] text-paper/45">
              hosted by
              <Link
                href={`/artists/${featureHost?.id}`}
                className="inline-flex items-center gap-1.5 font-bold text-paper/80 underline decoration-paper/25 underline-offset-4 hover:text-lime"
              >
                <Avatar
                  name={featureHost?.name ?? "Host"}
                  tone={featureHost?.accent ?? "#B98241"}
                  className="h-5 w-5 border-paper/40 text-[8px]"
                />
                {featureHost?.name}
              </Link>
            </p>
            <p className="mt-3 max-w-[480px] text-[12.5px] leading-relaxed text-paper/55">
              {featured.description}
            </p>

            <div className="mt-4 flex items-center gap-2.5 rounded-[5px] border border-paper/15 bg-paper/[0.05] px-3 py-2">
              <span className="text-lime">
                <Equalizer />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-bold text-paper">
                  {featureTrack?.title}
                </p>
                <p className="truncate text-[9.5px] text-paper/40">
                  {featureArtist?.name} · on the shared clock
                </p>
              </div>
              <span className="shrink-0 rounded-[3px] border border-paper/20 px-1.5 py-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-paper/50">
                live
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <PlayCollectionButton
                tracks={featureTracks}
                label="Listen in"
                playingLabel="Pause the booth"
                variant="cream"
                size="md"
              />
              <Link
                href={`/social/${featured.id}`}
                className="press inline-flex h-10 items-center gap-2 rounded-[6px] border border-paper/30 px-4 text-[12px] font-bold text-paper/80 hover:border-paper/60 hover:text-paper"
              >
                Enter the booth
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[320px]">
            <span
              className="display pointer-events-none absolute -left-5 -top-9 select-none text-[104px] leading-none text-paper/[0.06]"
              aria-hidden="true"
            >
              01
            </span>
            <div className="absolute inset-8 animate-pulse-ring rounded-full bg-lime/10" aria-hidden="true" />
            <div className="relative rotate-[2deg] overflow-hidden rounded-[8px] border border-paper/20 shadow-[12px_14px_0_-4px_rgba(0,0,0,0.45)] transition-transform duration-700 hover:rotate-0">
              <div className="aspect-square">
                <CoverArt theme={featured.theme} title={featured.name} seed={featured.id} meta />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {["Mina", "Tobi", "Lena", "Kofi"].map((name, index) => (
                    <Avatar
                      key={name}
                      name={name}
                      tone={[featured.theme.a, featured.theme.b, "#CB7087", "#B98241"][index]}
                      className="h-7 w-7 border-2 border-espresso-950 text-[8px]"
                    />
                  ))}
                </div>
                <span className="rounded-[3px] border border-paper/25 bg-black/50 px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-paper/70">
                  {formatCount(featured.listeners)} in
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lobby ------------------------------------------------------ */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-[8.5px] text-espresso/35">The lobby</p>
            <h2 className="mt-1 text-[24px] font-extrabold tracking-[-0.03em] text-espresso sm:text-[28px]">
              Pull up a chair
            </h2>
          </div>
          <div className="flex items-center gap-1.5 rounded-[5px] border border-espresso/15 bg-paper-50 p-1">
            {(
              [
                ["all", "All booths"],
                ["public", "Public"],
                ["private", "Invite only"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setVisibility(value)}
                aria-pressed={visibility === value}
                className={cn(
                  "press inline-flex h-7 items-center gap-1 rounded-[4px] px-2.5 text-[10px] font-bold uppercase tracking-[0.08em]",
                  visibility === value
                    ? "bg-espresso text-paper"
                    : "text-espresso/45 hover:text-espresso",
                )}
              >
                {value === "private" ? <Lock className="h-2.5 w-2.5" /> : null}
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Chip active={genre === "all"} onClick={() => setGenre("all")}>
            Every genre
          </Chip>
          {genres.map((value) => (
            <Chip key={value} active={genre === value} onClick={() => setGenre(value)}>
              {value.replace("-", " ")}
            </Chip>
          ))}
          <span className="ml-auto text-[9px] font-bold uppercase tracking-[0.14em] text-espresso/30">
            {filtered.length} of {rooms.length} booths
          </span>
        </div>

        {filtered.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                index={rooms.findIndex((item) => item.id === room.id)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-[10px] border border-dashed border-espresso/25 bg-paper-50 px-6 py-14 text-center">
            <p className="text-[15px] font-bold text-espresso">No booths match that filter.</p>
            <p className="mx-auto mt-1.5 max-w-sm text-[11.5px] leading-relaxed text-espresso/45">
              Try another genre, or open a booth and start the room yourself.
            </p>
            <button
              type="button"
              onClick={() => {
                setVisibility("all");
                setGenre("all");
              }}
              className="press mt-4 inline-flex h-9 items-center rounded-[5px] bg-espresso px-4 text-[11px] font-bold text-paper"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* How it works ---------------------------------------------- */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: Clock3,
            title: "One shared clock",
            copy: "Position is computed from a timestamp, not polled. Late joiners and reconnects land on the same second.",
            accent: "text-rose",
          },
          {
            icon: ShieldCheck,
            title: "Licensed or silent",
            copy: "Rooms only stream catalogue audio we are cleared to play. Where a licence is missing, the clock still runs honestly.",
            accent: "text-leaf",
          },
          {
            icon: Users,
            title: "Moderated by hosts",
            copy: "Hosts hold the aux and the room rules. Reports land in the moderation log; private booths need a code.",
            accent: "text-clay",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-[8px] border border-espresso/15 bg-paper-50 p-4">
              <Icon className={cn("h-4 w-4", item.accent)} />
              <p className="mt-2.5 text-[12.5px] font-bold text-espresso">{item.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-espresso/45">{item.copy}</p>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-[10px] border-2 border-espresso/20 bg-lime px-5 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="flex items-center gap-2 text-[8.5px] font-extrabold uppercase tracking-[0.18em] text-leaf">
            <Radio className="h-3 w-3" />
            Open a booth
          </p>
          <p className="mt-1.5 text-[19px] font-extrabold leading-tight tracking-[-0.03em] text-espresso">
            Every listener is a curator in waiting.
          </p>
        </div>
        <Link
          href="/profile"
          className="press inline-flex h-10 shrink-0 items-center gap-2 rounded-[6px] border border-espresso bg-espresso px-4 text-[12px] font-bold text-paper hover:bg-espresso-800"
        >
          Get on the host list
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-[6px] border border-espresso/15 bg-paper-50 px-3 py-2.5">
      <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/35">
        {label}
      </p>
      <p className="folio mt-1 text-[22px] leading-none text-espresso">{value}</p>
      {note ? <p className="mt-1 text-[8.5px] text-espresso/30">{note}</p> : null}
    </div>
  );
}
