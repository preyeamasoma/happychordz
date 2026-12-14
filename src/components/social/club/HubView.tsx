"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Disc3,
  Heart,
  MessageSquare,
  Moon,
  Radio,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { RoomCard } from "@/components/cards/RoomCard";
import { useSocial } from "@/components/providers/SocialProvider";
import { Badge, Equalizer, Stamp } from "@/components/ui/primitives";
import { formatCount, getAlbum, getTrack, moods, rooms } from "@/lib/data";
import {
  battles,
  events,
  getPerson,
  hoursLabel,
  moments as seededMoments,
  notifications,
  rankedMatches,
  soundClashes,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, PersonBadge, XpMeter } from "./ClubUI";

const sections = [
  {
    href: "/social/vibematch",
    index: "02",
    title: "VibeMatch",
    blurb: "Music compatibility, scored honestly. Find the people whose records already live next to yours.",
    icon: Heart,
    tone: "bg-rose text-paper",
    meta: () => `${rankedMatches()[0]?.match.score ?? 94}% top match`,
  },
  {
    href: "/social/moments",
    index: "03",
    title: "Music Moments",
    blurb: "A song, a caption, twenty-four hours. Stories built around records instead of selfies.",
    icon: Sparkles,
    tone: "bg-lime text-espresso",
    meta: () => `${seededMoments.length + 1} live now`,
  },
  {
    href: "/social/underground",
    index: "04",
    title: "The Underground",
    blurb: "Small audiences, large feelings. Community-curated hidden gems and the artists behind them.",
    icon: Disc3,
    tone: "bg-espresso text-paper",
    meta: () => "6 gems this week",
  },
  {
    href: "/social/battles",
    index: "05",
    title: "Battle of the Vibes",
    blurb: "Pick a side, defend it in the comments, and watch the club rankings move.",
    icon: Swords,
    tone: "bg-clay text-paper",
    meta: () => `${battles.length} open debates`,
  },
  {
    href: "/social/moodsync",
    index: "06",
    title: "MoodSync",
    blurb: "Tell the club how you feel. It answers with people, playlists, rooms and conversations.",
    icon: Moon,
    tone: "bg-rose text-paper",
    meta: () => "8 moods, one floor",
  },
  {
    href: "/social/soundclash",
    index: "07",
    title: "SoundClash",
    blurb: "Four tracks, one theme. Build the mix, enter it, and let the club vote.",
    icon: Trophy,
    tone: "bg-lime text-espresso",
    meta: () => `${soundClashes[0]?.entries.length ?? 4} entries`,
  },
];

export function HubView() {
  const { xp, level, levelTitle, progress, unread, moments, saves, mood } = useSocial();
  const topMatches = rankedMatches().slice(0, 3);
  const liveRooms = rooms.filter((room) => room.isLive).slice(0, 3);
  const liveListening = rooms.reduce((sum, room) => sum + room.listeners, 0);
  const tonight = events.slice(0, 3);
  const latestMoments = [...moments, ...seededMoments].slice(0, 4);
  const wire = notifications.slice(0, 3);
  const battle = battles[0];
  const currentMood = moods.find((item) => item.id === mood);

  return (
    <div className="space-y-10">
      {/* Hero ------------------------------------------------------ */}
      <section className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 px-5 py-7 sm:px-8 sm:py-10">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
        <div className="pointer-events-none absolute -right-24 -top-28 h-[360px] w-[360px] rounded-full bg-rose/20 blur-[110px]" aria-hidden="true" />
        <div className="relative grid items-end gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Stamp className="border-lime text-lime">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-lime" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
                </span>
                Members&apos; floor
              </Stamp>
              <span className="folio text-[10px] text-paper/50">Pass no. 008</span>
              <span className="h-1 w-1 rounded-full bg-paper/25" />
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-paper/55">Est. Lagos</span>
            </div>
            <h1 className="display mt-3 text-[clamp(48px,8vw,96px)] leading-[0.84] text-paper">
              The club
              <br />
              is <span className="text-lime">open.</span>
            </h1>
            <p className="mt-4 max-w-[540px] text-[13px] leading-relaxed text-paper/65">
              Booths run on a real shared clock. The rest of the floor is for everything around the
              record — matching taste, trading moments, arguing about the sunset, building the next
              mix.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/social/rooms"
                className="press inline-flex h-10 items-center gap-2 border border-paper/30 bg-paper px-4 text-[12px] font-bold text-espresso hover:bg-lime"
              >
                <Radio className="h-3.5 w-3.5" />
                Enter a booth
              </Link>
              <Link
                href="/social/moments"
                className="press inline-flex h-10 items-center gap-2 border border-paper/30 px-4 text-[12px] font-bold text-paper/80 hover:border-paper/60 hover:text-paper"
              >
                Post a moment
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Tonight's card */}
          <div className="border border-paper/15 bg-paper/[0.05] p-4 backdrop-blur-sm">
            <p className="flex items-center justify-between text-[8px] font-extrabold uppercase tracking-[0.2em] text-paper/50">
              <span>Tonight at the club</span>
              <CalendarDays className="h-3 w-3" />
            </p>
            <ul className="mt-3 space-y-3">
              {tonight.map((event) => (
                <li key={event.id} className="flex items-start gap-2.5 border-t border-paper/10 pt-2.5 first:border-0 first:pt-0">
                  <span className="folio w-9 shrink-0 text-[10px] leading-tight text-lime">{event.time}</span>
                  <span className="min-w-0">
                    <Link href={`/social/events`} className="block text-[11.5px] font-bold leading-snug text-paper hover:text-lime">
                      {event.title}
                    </Link>
                    <span className="mt-0.5 block text-[9px] text-paper/45">
                      {event.day} · {formatCount(event.attendees)} in
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/social/events"
              className="mt-3 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-paper/55 hover:text-lime"
            >
              Full programme <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-2 gap-2 border-t border-paper/15 pt-4 sm:grid-cols-4">
          {[
            { label: "Booths live", value: String(liveRooms.length).padStart(2, "0") },
            { label: "Listening now", value: formatCount(liveListening) },
            { label: "Moments today", value: String(seededMoments.length + moments.length) },
            { label: "Members", value: "12.4k" },
          ].map((stat) => (
            <div key={stat.label} className="border-l-2 border-paper/15 pl-2.5 first:border-0 first:pl-0 sm:first:border-l-2 sm:first:pl-2.5">
              <p className="text-[7.5px] font-extrabold uppercase tracking-[0.16em] text-paper/45">{stat.label}</p>
              <p className="folio mt-1 text-[24px] leading-none text-paper">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Your pass ------------------------------------------------- */}
      <section className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="ticket border border-espresso/20 bg-paper-50 px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-espresso bg-lime text-[12px] font-extrabold text-espresso">
                AO
              </div>
              <div className="min-w-0">
                <p className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-espresso/40">Your pass</p>
                <p className="text-[15px] font-extrabold leading-tight text-espresso">Ada Okafor</p>
                <p className="text-[9.5px] text-espresso/45">Level {level} · {levelTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:block">
                <p className="text-right text-[8px] font-extrabold uppercase tracking-[0.14em] text-espresso/40">
                  {formatCount(xp)} / {formatCount(3000)} XP
                </p>
                <XpMeter value={progress} className="mt-1 w-24" />
              </div>
              <Link
                href="/social/points"
                className="press inline-flex h-8 items-center gap-1.5 border border-espresso/25 px-2.5 text-[10px] font-bold text-espresso hover:border-espresso/60"
              >
                <Star className="h-3 w-3 text-rose" />
                {between(xp)}
              </Link>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-dashed border-espresso/20 pt-3">
            <Badge tone="lime">
              <Sparkles className="h-2.5 w-2.5" /> Music Head
            </Badge>
            <Badge tone="gold">Vinyl Soul</Badge>
            <Badge tone="coral">Trendsetter</Badge>
            <span className="ml-auto text-[9px] text-espresso/45">
              Mood: <span className="font-bold text-espresso/70">{currentMood?.name ?? "Main character"}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <QuickTile href="/social/messages" label="Messages" value={unread ? `${unread} new` : "Up to date"} icon={MessageSquare} />
          <QuickTile href="/social/moments" label="Moments" value={`${moments.length > 0 ? "1 yours" : "Feed"}`} icon={Sparkles} />
          <QuickTile href="/social/vibematch" label="Top match" value={`${rankedMatches()[0]?.match.score ?? 94}%`} icon={Heart} />
          <QuickTile href="/social/underground" label="Saved gems" value={String(saves.length + 6)} icon={Disc3} />
        </div>
      </section>

      {/* Sections ------------------------------------------------- */}
      <section>
        <ClubSection
          index="02—07"
          eyebrow="The rest of the floor"
          title="Six rooms, one membership"
          description="Every section is a different way to use the same taste. Start anywhere."
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Link
                key={section.href}
                href={section.href}
                className="ticket group relative flex flex-col justify-between border border-espresso/20 bg-paper-50 p-4 transition-colors hover:border-espresso/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={cn("flex h-9 w-9 items-center justify-center border border-espresso/20", section.tone)}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="folio text-[10px] text-rose">{section.index}</span>
                </div>
                <div className="mt-4">
                  <h3 className="text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-espresso group-hover:text-rose">
                    {section.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-espresso/55">{section.blurb}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-dashed border-espresso/20 pt-2.5">
                    <span className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-espresso/40">{section.meta()}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-espresso/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Moments rail + wire -------------------------------------- */}
      <section className="grid gap-8 xl:grid-cols-[1.35fr_0.65fr]">
        <div>
          <ClubSection
            index="03"
            eyebrow="Music Moments"
            title="What the club is playing"
            description="Twenty-four hours per moment. React, save the song, or post your own."
            action={
              <Link href="/social/moments" className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-espresso/55 hover:text-rose">
                All moments <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {latestMoments.map((moment) => {
              const person = getPerson(moment.personId);
              const track = getTrack(moment.trackId);
              return (
                <Link key={moment.id} href="/social/moments" className="group">
                  <div className="relative aspect-[4/5] overflow-hidden border border-espresso/20">
                    <CoverArt
                      theme={
                        track
                          ? getAlbum(track.albumId)?.theme ?? { base: "#241A1B", a: "#CB7087", b: "#EDF7BD", motif: "arc" }
                          : { base: "#241A1B", a: "#92745B", b: "#CB7087", motif: "grid" }
                      }
                      title={track?.title ?? "Moment"}
                      seed={moment.id}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/10 to-transparent opacity-90" />
                    <div className="absolute inset-x-2 bottom-2">
                      <p className="text-[10px] font-bold leading-tight text-paper line-clamp-2">{moment.caption}</p>
                      <p className="mt-1 flex items-center gap-1 text-[8px] uppercase tracking-[0.1em] text-paper/60">
                        <Equalizer className="scale-75 text-lime" />
                        {person?.name ?? "Ada"}
                      </p>
                    </div>
                    <span className="absolute right-2 top-2 rounded-full border border-paper/30 bg-espresso/60 px-1.5 py-0.5 text-[8px] font-bold text-paper">
                      {Math.max(1, 24 - moment.hoursAgo)}h
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <ClubSection index="08" eyebrow="The wire" title="Club notices" />
          <div className="mt-4 divide-y divide-espresso/12 border border-espresso/15 bg-paper-50">
            {wire.map((item) => (
              <Link key={item.id} href={item.href} className="group flex items-start gap-2.5 px-3 py-3 hover:bg-cream/[0.03]">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold leading-snug text-espresso group-hover:text-rose">{item.title}</span>
                  <span className="mt-0.5 block truncate text-[9.5px] text-espresso/45">{item.body}</span>
                </span>
                <span className="ml-auto shrink-0 text-[8px] uppercase tracking-[0.1em] text-espresso/35">{hoursLabel(item.hoursAgo)}</span>
              </Link>
            ))}
            <Link href="/social/notifications" className="flex items-center justify-between px-3 py-2.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-espresso/45 hover:text-rose">
              All notices <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Featured battle */}
          <div className="mt-4 border border-espresso/20 bg-espresso p-4 text-paper">
            <p className="flex items-center gap-1.5 text-[8px] font-extrabold uppercase tracking-[0.18em] text-lime">
              <Swords className="h-3 w-3" /> Battle of the vibes
            </p>
            <p className="mt-1.5 text-[15px] font-extrabold leading-tight">{battle.title}</p>
            <div className="mt-2.5 flex items-center gap-2 text-[10px] text-paper/60">
              <span className="font-bold text-paper">{battle.sides[0].label}</span>
              <span className="flex-1 border-t border-dashed border-paper/25" />
              <span className="font-bold text-paper">{battle.sides[1].label}</span>
            </div>
            <Link href="/social/battles" className="press mt-3 inline-flex h-8 items-center gap-1.5 border border-paper/30 px-2.5 text-[10px] font-bold text-paper hover:bg-paper/10">
              Pick a side <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* Live booths ---------------------------------------------- */}
      <section>
        <ClubSection
          index="01"
          eyebrow="The floor"
          title="Booths with a shared clock"
          description="Same record, same second. The rooms are real — the clock is the only thing that matters."
          action={
            <Link href="/social/rooms" className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-espresso/55 hover:text-rose">
              All booths <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {liveRooms.map((room) => (
            <RoomCard key={room.id} room={room} index={rooms.findIndex((item) => item.id === room.id)} />
          ))}
        </div>
      </section>

      {/* People you should know ------------------------------------ */}
      <section className="grid gap-3 lg:grid-cols-3">
        {topMatches.map(({ person, match }) => (
          <Link key={person.id} href={`/social/people/${person.id}`} className="group flex items-center gap-3 border border-espresso/15 bg-paper-50 p-3 transition-colors hover:border-espresso/40">
            <PersonBadge name={person.name} tone={person.tone} online={person.online} size="h-11 w-11" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-bold text-espresso group-hover:text-rose">{person.name}</p>
              <p className="truncate text-[9.5px] text-espresso/45">{person.status}</p>
              <p className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.12em] text-rose">{match.score}% match</p>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-espresso/30 group-hover:text-rose" />
          </Link>
        ))}
      </section>

      {/* CTA ------------------------------------------------------- */}
      <section className="flex flex-col items-start justify-between gap-4 border-2 border-espresso/20 bg-lime px-5 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="flex items-center gap-2 text-[8px] font-extrabold uppercase tracking-[0.18em] text-leaf">
            <Users className="h-3 w-3" /> Open a booth
          </p>
          <p className="mt-1.5 text-[19px] font-extrabold leading-tight tracking-[-0.03em] text-espresso">
            Every listener is a curator in waiting.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/social/soundclash" className="press inline-flex h-10 items-center gap-2 border border-espresso bg-espresso px-4 text-[12px] font-bold text-paper hover:bg-espresso-800">
            Build a SoundClash mix <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/social/events" className="press inline-flex h-10 items-center gap-2 border border-espresso/30 px-4 text-[12px] font-bold text-espresso hover:border-espresso/60">
            Host a night <Clock3 className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

function QuickTile({
  href,
  label,
  value,
  icon: Icon,
}: {
  href: string;
  label: string;
  value: string;
  icon: typeof Heart;
}) {
  return (
    <Link href={href} className="group flex flex-col justify-between border border-espresso/15 bg-paper-50 p-3 transition-colors hover:border-espresso/40">
      <Icon className="h-3.5 w-3.5 text-rose" />
      <div className="mt-2">
        <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-espresso/40">{label}</p>
        <p className="mt-0.5 text-[12px] font-bold text-espresso group-hover:text-rose">{value}</p>
      </div>
    </Link>
  );
}

function between(xp: number) {
  return `${formatCount(xp)} XP`;
}
