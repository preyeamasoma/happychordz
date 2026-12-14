"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  AtSign,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  Heart,
  Mail,
  MessageSquare,
  Sparkles,
  Star,
  Swords,
  Trophy,
  UserPlus,
} from "lucide-react";
import { useSocial } from "@/components/providers/SocialProvider";
import { Badge } from "@/components/ui/primitives";
import { hoursLabel, type ClubNotification } from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, ClubStat } from "./ClubUI";

type Filter = "all" | "unread" | "mentions" | "invites" | "votes";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "unread", label: "Unread" },
  { id: "mentions", label: "Mentions" },
  { id: "invites", label: "Invitations" },
  { id: "votes", label: "Battles & clashes" },
];

const kindMeta: Record<
  ClubNotification["kind"],
  { icon: typeof Bell; label: string; tone: string }
> = {
  reaction: { icon: Heart, label: "Reaction", tone: "text-rose" },
  invite: { icon: Mail, label: "Invitation", tone: "text-clay" },
  battle: { icon: Swords, label: "Battle", tone: "text-rose" },
  clash: { icon: Trophy, label: "SoundClash", tone: "text-gold" },
  mention: { icon: AtSign, label: "Mention", tone: "text-leaf" },
  level: { icon: Star, label: "Level up", tone: "text-gold" },
  follow: { icon: UserPlus, label: "Follow", tone: "text-clay" },
  event: { icon: CalendarDays, label: "Event", tone: "text-leaf" },
};

export function NotificationsView() {
  const { notifications, read, markRead, markAllRead, unread, xp, level } = useSocial();
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(() => {
    return notifications.filter((item) => {
      const isUnread = !read.includes(item.id);
      if (filter === "unread") return isUnread;
      if (filter === "mentions") return item.kind === "mention" || item.kind === "reaction";
      if (filter === "invites") return item.kind === "invite" || item.kind === "event";
      if (filter === "votes") return item.kind === "battle" || item.kind === "clash";
      return true;
    });
  }, [notifications, read, filter]);

  const groups = useMemo(() => {
    const today: ClubNotification[] = [];
    const earlier: ClubNotification[] = [];
    visible.forEach((item) => (item.hoursAgo <= 12 ? today : earlier).push(item));
    return { today, earlier };
  }, [visible]);

  return (
    <div className="space-y-8">
      {/* Masthead ------------------------------------------------- */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
            <span className="folio text-[11px] text-rose">08</span>
            <span className="h-px w-6 bg-espresso/25" />
            Notices · the club keeps you posted
          </p>
          <h1 className="display mt-2.5 text-[clamp(38px,6vw,68px)] leading-[0.88] text-espresso">
            Everything
            <br />
            <span className="text-rose">worth knowing.</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex h-9 items-center gap-1.5 border border-espresso/20 bg-paper-50 px-2.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-espresso/50">
            <Bell className="h-3 w-3 text-rose" /> {unread} unread
          </span>
          <button
            type="button"
            onClick={markAllRead}
            disabled={!unread}
            className="press inline-flex h-9 items-center gap-1.5 border border-espresso bg-espresso px-2.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-paper disabled:opacity-40"
          >
            <CheckCheck className="h-3 w-3" /> Mark all read
          </button>
        </div>
      </header>

      {/* Filters -------------------------------------------------- */}
      <section className="flex flex-wrap gap-1.5">
        {filters.map((item) => {
          const count =
            item.id === "all"
              ? notifications.length
              : item.id === "unread"
                ? unread
                : notifications.filter((entry) => {
                    if (item.id === "mentions") return entry.kind === "mention" || entry.kind === "reaction";
                    if (item.id === "invites") return entry.kind === "invite" || entry.kind === "event";
                    return entry.kind === "battle" || entry.kind === "clash";
                  }).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={cn(
                "press inline-flex h-8 items-center gap-1.5 border px-2.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em]",
                filter === item.id
                  ? "border-espresso bg-espresso text-paper"
                  : "border-espresso/20 bg-paper-50 text-espresso/55 hover:border-espresso/50 hover:text-espresso",
              )}
            >
              {item.label}
              <span className={cn("folio text-[9px]", filter === item.id ? "text-lime" : "text-rose/60")}>{count}</span>
            </button>
          );
        })}
      </section>

      {/* Notices -------------------------------------------------- */}
      <section>
        {visible.length ? (
          <div className="space-y-6">
            {groups.today.length ? (
              <div>
                <ClubSection index="08" eyebrow="Today" title="Fresh from the floor" />
                <div className="mt-3 divide-y divide-espresso/10 border border-espresso/15 bg-paper-50">
                  {groups.today.map((item) => (
                    <NoticeRow key={item.id} item={item} unread={!read.includes(item.id)} onRead={() => markRead(item.id)} />
                  ))}
                </div>
              </div>
            ) : null}

            {groups.earlier.length ? (
              <div>
                <ClubSection index="08" eyebrow="Earlier" title="Still worth a look" />
                <div className="mt-3 divide-y divide-espresso/10 border border-espresso/15 bg-paper-50">
                  {groups.earlier.map((item) => (
                    <NoticeRow key={item.id} item={item} unread={!read.includes(item.id)} onRead={() => markRead(item.id)} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="border border-dashed border-espresso/25 bg-paper-50 px-4 py-12 text-center">
            <CheckCheck className="mx-auto h-7 w-7 text-leaf" />
            <p className="mt-2 text-[13px] font-bold text-espresso">Nothing left in this filter.</p>
            <p className="mt-1 text-[10.5px] text-espresso/45">
              The club is quiet. Go start something — a moment, a mix, an argument.
            </p>
            <Link href="/social" className="press mt-3 inline-flex h-8 items-center gap-1.5 border border-espresso/30 px-3 text-[10px] font-bold text-espresso">
              Back to the floor <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        )}
      </section>

      {/* Digest --------------------------------------------------- */}
      <section className="grid gap-3 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="border border-espresso/15 bg-paper-50 p-4">
          <p className="flex items-center gap-2 text-[8px] font-extrabold uppercase tracking-[0.18em] text-espresso/40">
            <Sparkles className="h-3.5 w-3.5 text-rose" /> This week at a glance
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <ClubStat label="Notices" value={String(notifications.length)} note="all time" />
            <ClubStat label="Unread" value={String(unread)} note="needs you" />
            <ClubStat label="Your level" value={`${level}`} note={`${xp.toLocaleString()} XP`} />
            <ClubStat label="Club" value="12.4k" note="members" />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border border-espresso/20 bg-espresso p-4 text-paper">
          <div>
            <p className="flex items-center gap-1.5 text-[8px] font-extrabold uppercase tracking-[0.16em] text-lime">
              <MessageSquare className="h-3 w-3" /> Stay in the room
            </p>
            <p className="mt-1.5 text-[16px] font-extrabold leading-tight">
              Notices are a nudge. The conversation is in Messages.
            </p>
          </div>
          <Link
            href="/social/messages"
            className="press inline-flex h-9 w-fit items-center gap-1.5 bg-paper px-3 text-[11px] font-bold text-espresso hover:bg-lime"
          >
            Open messages <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Mentions note -------------------------------------------- */}
      <section className="flex items-start gap-2.5 border border-espresso/15 bg-paper-50 p-4">
        <AtSign className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
        <div>
          <p className="text-[11px] font-bold text-espresso">Mentions only count where the club can see them.</p>
          <p className="mt-0.5 text-[10px] leading-relaxed text-espresso/50">
            Tag a member with their handle in a group floor or a battle argument. Private DMs keep
            their mentions private — as they should.
          </p>
        </div>
      </section>
    </div>
  );
}

function NoticeRow({
  item,
  unread,
  onRead,
}: {
  item: ClubNotification;
  unread: boolean;
  onRead: () => void;
}) {
  const meta = kindMeta[item.kind];
  const Icon = meta.icon;
  return (
    <div className={cn("flex items-start gap-2.5 px-3 py-3 transition-colors", unread ? "bg-lime/20" : "hover:bg-cream/[0.03]")}>
      <span className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border", unread ? "border-espresso/25 bg-paper" : "border-espresso/15 bg-espresso/[0.03]", meta.tone)}>
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className={cn("text-[11.5px] font-bold leading-snug text-espresso", unread && "font-extrabold")}>{item.title}</p>
          {unread ? <span className="h-1.5 w-1.5 rounded-full bg-rose" aria-label="Unread" /> : null}
        </div>
        <p className="mt-0.5 text-[10px] leading-relaxed text-espresso/50">{item.body}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-[7.5px] font-extrabold uppercase tracking-[0.12em] text-espresso/35">
            {meta.label} · {hoursLabel(item.hoursAgo)}
          </span>
          <Link
            href={item.href}
            onClick={onRead}
            className="inline-flex items-center gap-0.5 text-[8px] font-extrabold uppercase tracking-[0.1em] text-rose hover:text-espresso"
          >
            Open <ArrowUpRight className="h-2.5 w-2.5" />
          </Link>
        </div>
      </div>
      <button
        type="button"
        onClick={onRead}
        disabled={!unread}
        aria-label={unread ? "Mark as read" : "Already read"}
        className={cn(
          "press mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border",
          unread ? "border-espresso/25 text-espresso/50 hover:border-espresso/60" : "border-transparent text-leaf",
        )}
      >
        <Check className="h-3 w-3" />
      </button>
    </div>
  );
}
