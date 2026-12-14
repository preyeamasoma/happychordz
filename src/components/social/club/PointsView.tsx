"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Bolt,
  Crown,
  Disc3,
  Flame,
  Hand,
  Headphones,
  Radio,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { useSocial } from "@/components/providers/SocialProvider";
import { Avatar, Badge, Stamp } from "@/components/ui/primitives";
import { formatCount, getAlbum, getTrack } from "@/lib/data";
import {
  badges,
  fallbackTheme,
  getPerson,
  LEVELS,
  levelForXp,
  XP_VALUES,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, ClubStat, PersonBadge, XpMeter } from "./ClubUI";

const badgeIcons = {
  headphones: Headphones,
  disc: Disc3,
  spark: Sparkles,
  flame: Flame,
  crown: Crown,
  radio: Radio,
  hand: Hand,
  bolt: Bolt,
};

const badgeTones = {
  lime: "border-leaf/50 bg-lime text-espresso",
  rose: "border-rose/40 bg-rose text-paper",
  clay: "border-clay/50 bg-clay text-paper",
  gold: "border-gold/50 bg-gold/20 text-clay",
  leaf: "border-leaf/50 bg-leaf/20 text-leaf",
};

const earnActions = [
  { key: "Underground find", detail: "Submit a hidden gem the club votes on", points: XP_VALUES.undergroundSubmit, href: "/social/underground" },
  { key: "SoundClash entry", detail: "Build and enter a four-track mix", points: XP_VALUES.clashSubmit, href: "/social/soundclash" },
  { key: "Music Moment", detail: "Post a song with a real caption", points: XP_VALUES.moment, href: "/social/moments" },
  { key: "Battle argument", detail: "Defend a pick with a reason", points: XP_VALUES.battleComment, href: "/social/battles" },
  { key: "Event RSVP", detail: "Join a listening party or debate", points: XP_VALUES.eventJoin, href: "/social/events" },
  { key: "Discovery saved", detail: "Keep a song someone else found", points: XP_VALUES.saveDiscovery, href: "/social/vibematch" },
];

export function PointsView() {
  const { xp, level, levelTitle, progress, xpLog, saves, follows, events, notifications, read } = useSocial();
  const current = levelForXp(xp);
  const next = current.next;

  const leaderboard = [
    ...getLeaderRows(xp),
  ].sort((a, b) => b.xp - a.xp);

  const myRank = leaderboard.findIndex((entry) => entry.self) + 1;
  const earned = badges.filter((badge) => badge.earned).length;
  const unread = notifications.filter((item) => !read.includes(item.id)).length;

  return (
    <div className="space-y-9">
      {/* Masthead ------------------------------------------------- */}
      <header>
        <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
          <span className="folio text-[11px] text-rose">09</span>
          <span className="h-px w-6 bg-espresso/25" />
          VibePoints · earn it properly
        </p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <h1 className="display text-[clamp(42px,7.4vw,88px)] leading-[0.86] text-espresso">
            Points for
            <br />
            <span className="text-rose">real contributions.</span>
          </h1>
          <p className="lede max-w-[480px]">
            No streaks, no scrolling rewards. VibePoints come from finding records, making arguments
            and showing up. The club keeps the receipts.
          </p>
        </div>
      </header>

      {/* Pass + level --------------------------------------------- */}
      <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 p-5 sm:p-6">
          <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
          <div className="pointer-events-none absolute -right-16 -top-20 h-[280px] w-[280px] rounded-full bg-rose/20 blur-[100px]" aria-hidden="true" />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Stamp className="border-lime text-lime">
                <Star className="h-3 w-3" /> Member pass
              </Stamp>
              <span className="folio text-[10px] text-paper/45">Rank #{myRank} of {leaderboard.length}</span>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-4">
              <div className="flex items-baseline gap-2">
                <span className="display text-[clamp(58px,10vw,104px)] leading-none text-paper">{level}</span>
                <div className="pb-2">
                  <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-paper/45">Level</p>
                  <p className="text-[14px] font-extrabold leading-tight text-lime">{levelTitle}</p>
                </div>
              </div>
              <div className="min-w-[160px] flex-1">
                <div className="flex items-baseline justify-between">
                  <span className="folio text-[15px] text-paper">{formatCount(xp)} XP</span>
                  <span className="text-[8.5px] uppercase tracking-[0.1em] text-paper/45">
                    {next ? `${formatCount(current.toNext)} to level ${next.level}` : "Top level"}
                  </span>
                </div>
                <XpMeter value={progress} tone="light" className="mt-1.5 w-full" />
                <p className="mt-1.5 text-[8px] uppercase tracking-[0.1em] text-paper/40">
                  {next ? `${formatCount(current.min)} → ${formatCount(next.min)} XP` : "Headliner · maximum"}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-paper/15 pt-3 sm:grid-cols-4">
              {[
                { label: "Badges", value: `${earned}/${badges.length}` },
                { label: "Saved finds", value: String(saves.length) },
                { label: "Following", value: String(follows.length) },
                { label: "Events", value: String(events.length) },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-[7px] font-extrabold uppercase tracking-[0.14em] text-paper/45">{stat.label}</p>
                  <p className="folio mt-0.5 text-[19px] leading-none text-paper">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href="/social/moments" className="press inline-flex h-8 items-center gap-1.5 bg-lime px-2.5 text-[10px] font-bold text-espresso hover:bg-lime/90">
                Earn points now <ArrowUpRight className="h-3 w-3" />
              </Link>
              <span className="text-[8.5px] uppercase tracking-[0.1em] text-paper/45">
                {unread ? `${unread} unread notices` : "All caught up"}
              </span>
            </div>
          </div>
        </div>

        {/* Level ladder */}
        <div className="border border-espresso/20 bg-paper-50">
          <p className="border-b border-espresso/15 px-3 py-2 text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">
            The ladder
          </p>
          <div className="max-h-[420px] overflow-y-auto">
            {LEVELS.map((entry) => {
              const reached = xp >= entry.min;
              const isCurrent = entry.level === level;
              return (
                <div
                  key={entry.level}
                  className={cn(
                    "flex items-center gap-2 border-b border-espresso/10 px-3 py-1.5 last:border-0",
                    isCurrent && "bg-lime/40",
                  )}
                >
                  <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-extrabold", reached ? "bg-espresso text-paper" : "border border-espresso/20 text-espresso/35")}>
                    {entry.level}
                  </span>
                  <span className={cn("flex-1 text-[10px] font-bold", reached ? "text-espresso" : "text-espresso/40")}>
                    {entry.title}
                  </span>
                  <span className="folio text-[9px] text-espresso/35">{formatCount(entry.min)}</span>
                  {isCurrent ? <span className="text-[7px] font-extrabold uppercase tracking-[0.1em] text-leaf">you</span> : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Badges --------------------------------------------------- */}
      <section>
        <ClubSection
          index="09"
          eyebrow="Achievements"
          title="Badges worth carrying"
          description="Most of these cannot be bought, farmed or spammed. They come from other members noticing."
          action={<Badge tone="gold">{earned} earned</Badge>}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((badge) => {
            const Icon = badgeIcons[badge.icon];
            return (
              <article
                key={badge.id}
                className={cn(
                  "relative flex items-start gap-3 border p-3",
                  badge.earned ? "border-espresso/25 bg-paper-50" : "border-dashed border-espresso/20 bg-paper-50/60",
                )}
              >
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2", badge.earned ? badgeTones[badge.tone] : "border-espresso/15 bg-espresso/[0.03] text-espresso/25")}>
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className={cn("text-[12px] font-extrabold", badge.earned ? "text-espresso" : "text-espresso/45")}>{badge.name}</p>
                    {badge.earned ? <Award className="h-3 w-3 shrink-0 text-gold" /> : null}
                  </div>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-espresso/50">{badge.description}</p>
                  {badge.progress ? (
                    <p className={cn("mt-1 text-[8px] font-bold uppercase tracking-[0.1em]", badge.earned ? "text-leaf" : "text-espresso/35")}>
                      {badge.progress}
                    </p>
                  ) : null}
                </div>
                {!badge.earned ? (
                  <span className="absolute right-2 top-2 text-[7px] font-extrabold uppercase tracking-[0.1em] text-espresso/25">locked</span>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      {/* Earning actions ------------------------------------------ */}
      <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <ClubSection index="09" eyebrow="Ways to earn" title="What the club rewards" />
          <div className="mt-3 divide-y divide-espresso/12 border border-espresso/15 bg-paper-50">
            {earnActions.map((action) => (
              <Link key={action.key} href={action.href} className="group flex items-center gap-3 px-3 py-2.5 hover:bg-cream/[0.03]">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-espresso/15 bg-paper text-[9px] font-extrabold text-rose">
                  +{action.points}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold text-espresso group-hover:text-rose">{action.key}</span>
                  <span className="block truncate text-[9px] text-espresso/45">{action.detail}</span>
                </span>
                <ArrowUpRight className="h-3 w-3 shrink-0 text-espresso/25 group-hover:text-rose" />
              </Link>
            ))}
          </div>
          <p className="mt-2 text-[8.5px] leading-relaxed text-espresso/40">
            Points are awarded once per action, not per click. Re-voting switches your side without
            paying twice.
          </p>
        </div>

        {/* XP log */}
        <div>
          <ClubSection index="09" eyebrow="The receipt" title="Your VibePoints log" action={<Badge tone="neutral">{xpLog.length} entries</Badge>} />
          <div className="mt-3 max-h-[322px] overflow-y-auto border border-espresso/15 bg-paper-50">
            {xpLog.map((entry) => (
              <div key={entry.key} className="flex items-center gap-2.5 border-b border-espresso/10 px-3 py-2 last:border-0">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-leaf/20 text-[8px] font-extrabold text-leaf">+</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10.5px] font-bold text-espresso">{entry.label}</span>
                  <span className="block text-[8px] uppercase tracking-[0.08em] text-espresso/35">{timeAgo(entry.at)}</span>
                </span>
                <span className="folio shrink-0 text-[11px] text-espresso/60">+{entry.points}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leaderboard ---------------------------------------------- */}
      <section>
        <ClubSection
          index="09"
          eyebrow="The standings"
          title="This week's leaderboard"
          description="Participation only. Nobody can buy their way up this list."
          action={
            <Link href="/profile" className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-espresso/45 hover:text-rose">
              Your profile <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {leaderboard.map((entry, index) => (
            <div
              key={entry.id}
              className={cn(
                "flex items-center gap-2.5 border p-3",
                entry.self ? "border-espresso bg-lime/40" : "border-espresso/15 bg-paper-50",
              )}
            >
              <span className="folio w-5 shrink-0 text-[12px] text-rose">{String(index + 1).padStart(2, "0")}</span>
              <Avatar name={entry.name} tone={entry.tone} className="h-8 w-8 text-[10px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold text-espresso">
                  {entry.name} {entry.self ? <span className="text-rose">· you</span> : null}
                </p>
                <p className="text-[8px] uppercase tracking-[0.1em] text-espresso/35">Level {entry.level} · {entry.title}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="folio text-[11px] text-espresso/65">{formatCount(entry.xp)}</p>
                {index === 0 ? <Trophy className="ml-auto h-3 w-3 text-gold" /> : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saved discoveries ---------------------------------------- */}
      <section>
        <ClubSection
          index="09"
          eyebrow="Saved discoveries"
          title="Records the club gave you"
          description="Saving a find is worth a few points. Keeping it is the whole idea."
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {saves.slice(0, 4).map((save) => {
            const track = getTrack(save.trackId);
            const album = track ? getAlbum(track.albumId) : undefined;
            const from = getPerson(save.from);
            return track ? (
              <div key={save.trackId} className="flex items-center gap-2.5 border border-espresso/15 bg-paper-50 p-2">
                <div className="h-10 w-10 shrink-0 overflow-hidden border border-espresso/20">
                  <CoverArt theme={album?.theme ?? fallbackTheme} title={track.title} seed={track.id} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[10.5px] font-bold text-espresso">{track.title}</p>
                  <p className="truncate text-[8.5px] text-espresso/45">
                    from {from?.name ?? "the club"}
                  </p>
                </div>
              </div>
            ) : null;
          })}
          {!saves.length ? (
            <p className="border border-dashed border-espresso/25 px-3 py-5 text-[10px] text-espresso/45 sm:col-span-2 lg:col-span-4">
              Nothing saved yet. Every VibeMatch profile and Moment has a save button.
            </p>
          ) : null}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <ClubStat label="Your XP" value={formatCount(xp)} note={`${formatCount(current.toNext)} to next`} />
        <ClubStat label="Current level" value={`${level}`} note={levelTitle} />
        <ClubStat label="Badges" value={`${earned}/${badges.length}`} note="earned" />
        <ClubStat label="Rank" value={`#${myRank}`} note={`of ${leaderboard.length} members`} />
      </section>
    </div>
  );
}

function getLeaderRows(xp: number) {
  return [
    ...getPeopleRows(),
    {
      id: "you",
      name: "Ada Okafor",
      tone: "#CB7087",
      level: levelForXp(xp).level,
      title: levelForXp(xp).title,
      xp,
      self: true,
    },
  ];
}

function getPeopleRows() {
  return [
    "kofi",
    "tara",
    "mina",
    "thandi",
    "sana",
    "amara",
    "tobi",
    "diego",
    "lena",
    "noor",
    "ife",
    "jules",
  ]
    .map((id) => getPerson(id))
    .filter((person): person is NonNullable<typeof person> => Boolean(person))
    .map((person) => ({
      id: person.id,
      name: person.name,
      tone: person.tone,
      level: person.level,
      title: levelForXp(person.xp).title,
      xp: person.xp,
      self: false,
    }));
}

function timeAgo(at: number) {
  const minutes = Math.max(0, Math.round((Date.now() - at) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
