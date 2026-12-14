"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Plus,
  Radio,
  Users,
} from "lucide-react";
import { useSocial } from "@/components/providers/SocialProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar, Badge, Stamp } from "@/components/ui/primitives";
import { formatCount, getArtist, getTrack, getRoom } from "@/lib/data";
import { events, getPerson, type ClubEvent } from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, ClubStat } from "./ClubUI";

export function EventsView() {
  const { events: joined, toggleEvent } = useSocial();
  const { pushToast } = useToast();
  const [filter, setFilter] = useState<"all" | "joined" | "live">("all");

  const featured = events[0];
  const list = events.filter((event) => {
    if (filter === "joined") return joined.includes(event.id);
    if (filter === "live") return Boolean(event.roomId);
    return true;
  });

  const rsvp = (event: ClubEvent) => {
    const on = toggleEvent(event.id);
    if (on) {
      pushToast({
        title: "You're on the list",
        description: `${event.title} · ${event.day} at ${event.time}. +12 VibePoints.`,
        accent: "lime",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Masthead ------------------------------------------------- */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
            <span className="folio text-[11px] text-rose">11</span>
            <span className="h-px w-6 bg-espresso/25" />
            The programme · listening parties &amp; debates
          </p>
          <h1 className="display mt-2.5 text-[clamp(38px,6vw,68px)] leading-[0.88] text-espresso">
            Nights worth
            <br />
            <span className="text-rose">clearing the diary for.</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex h-9 items-center gap-1.5 border border-espresso/20 bg-paper-50 px-2.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-espresso/50">
            <CalendarDays className="h-3 w-3 text-rose" /> {events.length} this month
          </span>
          <span className="flex h-9 items-center gap-1.5 border border-espresso/20 bg-paper-50 px-2.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-espresso/50">
            <Check className="h-3 w-3 text-leaf" /> {joined.length} on your list
          </span>
        </div>
      </header>

      {/* Featured ------------------------------------------------- */}
      <section className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 p-5 sm:p-7">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
        <div className="pointer-events-none absolute -left-16 -bottom-24 h-[300px] w-[300px] rounded-full bg-lime/10 blur-[100px]" aria-hidden="true" />
        <div className="relative grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Stamp className="border-lime text-lime">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-lime" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
                </span>
                Featured night
              </Stamp>
              <Badge tone="neutral">{featured.genre}</Badge>
            </div>
            <h2 className="display mt-3 text-[clamp(30px,5.2vw,56px)] leading-[0.92] text-paper">{featured.title}</h2>
            <p className="mt-2 max-w-[540px] text-[12.5px] leading-relaxed text-paper/65">{featured.blurb}</p>

            <div className="mt-4 flex flex-wrap gap-4 border-t border-paper/15 pt-3">
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-paper/60">
                <CalendarDays className="h-3.5 w-3.5 text-lime" /> {featured.day}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-paper/60">
                <Clock3 className="h-3.5 w-3.5 text-lime" /> {featured.time}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-paper/60">
                <Users className="h-3.5 w-3.5 text-lime" /> {formatCount(featured.attendees)} going
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => rsvp(featured)}
                aria-pressed={joined.includes(featured.id)}
                className={cn(
                  "press inline-flex h-10 items-center gap-2 px-4 text-[12px] font-bold",
                  joined.includes(featured.id)
                    ? "bg-paper text-espresso hover:bg-paper/90"
                    : "bg-lime text-espresso hover:bg-lime/90",
                )}
              >
                {joined.includes(featured.id) ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {joined.includes(featured.id) ? "You're on the list" : "Save my spot · +12"}
              </button>
              {featured.roomId ? (
                <Link
                  href={`/social/${featured.roomId}`}
                  className="press inline-flex h-10 items-center gap-2 border border-paper/30 px-4 text-[12px] font-bold text-paper/80 hover:border-paper/60 hover:text-paper"
                >
                  <Radio className="h-3.5 w-3.5" /> Room page
                </Link>
              ) : null}
            </div>
          </div>

          {/* Host + room card */}
          <div className="border border-paper/20 bg-paper/[0.04] p-4 backdrop-blur-sm">
            <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-paper/45">Hosted by</p>
            <HostLine id={featured.hostId} />
            <div className="mt-3 border-t border-paper/10 pt-3">
              <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-paper/45">In the booth</p>
              <p className="mt-1 text-[12px] font-bold text-paper">
                {featured.roomId ? getRoom(featured.roomId)?.name ?? "Club room" : "The main floor"}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-snug text-paper/55">
                {featured.roomId
                  ? getTrack(getRoom(featured.roomId)?.nowPlayingId ?? "")?.title
                    ? `Now playing ${getTrack(getRoom(featured.roomId)?.nowPlayingId ?? "")?.title}`
                    : "Shared clock, live conversation."
                  : "Opens on the night."}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.1em] text-paper/45">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" /> Doors {featured.time} · {featured.day}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">
              {["Listening party", "Live chat", "Club only"].map((tag) => (
                <span key={tag} className="border border-paper/20 px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em] text-paper/55">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filters -------------------------------------------------- */}
      <section className="flex flex-wrap gap-1.5">
        {[
          { id: "all" as const, label: "Full programme" },
          { id: "joined" as const, label: "My list" },
          { id: "live" as const, label: "With a room" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
            className={cn(
              "press inline-flex h-8 items-center border px-2.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em]",
              filter === item.id
                ? "border-espresso bg-espresso text-paper"
                : "border-espresso/20 bg-paper-50 text-espresso/55 hover:border-espresso/50",
            )}
          >
            {item.label}
          </button>
        ))}
      </section>

      {/* Programme ------------------------------------------------ */}
      <section>
        <ClubSection
          index="11"
          eyebrow="The diary"
          title="Everything on the club calendar"
          description="RSVP puts you on the guest list and adds the night to your pass. Rooms open at the listed time."
          action={<span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-espresso/35">{list.length} nights</span>}
        />

        <div className="mt-4 space-y-3">
          {list.map((event) => {
            const on = joined.includes(event.id);
            const room = event.roomId ? getRoom(event.roomId) : undefined;
            const track = room ? getTrack(room.nowPlayingId) : undefined;
            return (
              <article key={event.id} className={cn("ticket border bg-paper-50", on ? "border-espresso/40" : "border-espresso/20")}>
                <div className="grid gap-3 p-3 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-4">
                  {/* Date block */}
                  <div className="flex w-[74px] shrink-0 flex-col items-center justify-center border border-espresso/20 bg-paper px-1 py-2">
                    <span className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-rose">
                      {event.day.split(" ")[0]}
                    </span>
                    <span className="display mt-0.5 text-[27px] leading-none text-espresso">
                      {event.day.split(" ")[1]}
                    </span>
                    <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-espresso/45">
                      {event.day.split(" ")[2] ?? ""}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-[14px] font-extrabold leading-tight text-espresso">{event.title}</h3>
                      <Badge tone="neutral">{event.genre}</Badge>
                      {on ? <Badge tone="lime">on your list</Badge> : null}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-espresso/55">{event.blurb}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[8.5px] uppercase tracking-[0.1em] text-espresso/35">
                      <span className="inline-flex items-center gap-1"><Clock3 className="h-2.5 w-2.5" /> {event.time}</span>
                      <span className="inline-flex items-center gap-1"><Users className="h-2.5 w-2.5" /> {formatCount(event.attendees + (on ? 1 : 0))} going</span>
                      {room ? <span className="inline-flex items-center gap-1"><MapPin className="h-2.5 w-2.5" /> {room.name}</span> : null}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <HostLine id={event.hostId} compact />
                      {track ? <span className="truncate text-[8.5px] text-espresso/35">· {track.title}</span> : null}
                    </div>
                  </div>

                  <div className="flex w-full flex-col gap-1.5 sm:w-[150px] sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => rsvp(event)}
                      aria-pressed={on}
                      className={cn(
                        "press inline-flex h-8 items-center justify-center gap-1.5 border px-2.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em]",
                        on
                          ? "border-espresso bg-espresso text-paper"
                          : "border-espresso/25 text-espresso hover:border-espresso/60",
                      )}
                    >
                      {on ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {on ? "On the list" : "RSVP · +12"}
                    </button>
                    {event.roomId ? (
                      <Link
                        href={`/social/${event.roomId}`}
                        className="press inline-flex h-8 items-center justify-center gap-1.5 border border-espresso/20 px-2.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-espresso/55 hover:border-espresso/50 hover:text-espresso"
                      >
                        <Radio className="h-3 w-3" /> Room
                      </Link>
                    ) : (
                      <span className="inline-flex h-8 items-center justify-center border border-dashed border-espresso/20 px-2.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-espresso/30">
                        Room opens soon
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          {!list.length ? (
            <div className="border border-dashed border-espresso/25 bg-paper-50 px-4 py-10 text-center">
              <CalendarDays className="mx-auto h-6 w-6 text-espresso/25" />
              <p className="mt-2 text-[12px] font-bold text-espresso">Nothing booked in this filter yet.</p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="press mt-3 inline-flex h-8 items-center gap-1.5 border border-espresso/30 px-3 text-[10px] font-bold text-espresso"
              >
                See the full programme <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* Host a night --------------------------------------------- */}
      <section className="grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="border-2 border-espresso/20 bg-lime p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[8px] font-extrabold uppercase tracking-[0.18em] text-leaf">
            <Radio className="h-3.5 w-3.5" /> Host a night
          </p>
          <p className="mt-1.5 text-[19px] font-extrabold leading-tight tracking-[-0.02em] text-espresso">
            The floor is yours if the record is good.
          </p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-espresso/60">
            Members can open a booth, set a shared clock and invite the club. Successful parties earn
            the Scene Builder badge.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/social/rooms" className="press inline-flex h-9 items-center gap-1.5 bg-espresso px-3 text-[11px] font-bold text-paper hover:bg-espresso-800">
              Open a booth <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/social/points" className="press inline-flex h-9 items-center gap-1.5 border border-espresso/30 px-3 text-[11px] font-bold text-espresso hover:border-espresso/60">
              Host badges
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <ClubStat label="On your list" value={String(joined.length)} note="nights" />
          <ClubStat label="Next up" value={events.find((event) => joined.includes(event.id))?.day ?? "—"} note="your diary" />
          <ClubStat label="Club nights" value={String(events.length)} note="this month" />
          <ClubStat label="Doors" value="22:00" note="club time" />
        </div>
      </section>

      {/* House rules ---------------------------------------------- */}
      <section className="flex items-start gap-2.5 border border-espresso/15 bg-paper-50 p-4">
        <Users className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
        <div>
          <p className="text-[11px] font-bold text-espresso">Guest-list rules</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-espresso/50">
            RSVPs are free and one per member. If you cannot make it, take yourself off the list so
            somebody else can take the seat. Rooms open on a shared clock — arrive on time and you
            hear the record from the top.
          </p>
        </div>
      </section>
    </div>
  );
}

function HostLine({ id, compact = false }: { id: string; compact?: boolean }) {
  const person = getPerson(id);
  const artist = getArtist(id);
  const name = person?.name ?? artist?.name ?? "The club";
  const tone = person?.tone ?? artist?.theme.a ?? "#92745B";
  return (
    <div className={cn("flex items-center gap-2", compact ? "" : "mt-1.5")}>
      <Avatar name={name} tone={tone} className={compact ? "h-4 w-4 text-[6px]" : "h-8 w-8 text-[9px]"} />
      <div className="min-w-0">
        <p className={cn("truncate font-bold", compact ? "text-[9px] text-espresso/55" : "text-[12px] text-paper")}>
          {name}
        </p>
        {!compact ? (
          <p className="truncate text-[8.5px] uppercase tracking-[0.1em] text-paper/45">
            {person ? `${person.city} · member` : artist ? `${artist.origin} · artist` : "Happychordz"}
          </p>
        ) : null}
      </div>
    </div>
  );
}
