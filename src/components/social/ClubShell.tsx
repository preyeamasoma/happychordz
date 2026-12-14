"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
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
  type LucideIcon,
} from "lucide-react";
import { VibeRoomsMark } from "@/components/brand/VibeRoomsMark";
import { useSocial } from "@/components/providers/SocialProvider";
import { formatCount } from "@/lib/data";
import { cn } from "@/lib/utils";
import { XpMeter } from "./club/ClubUI";

type ClubNav = {
  href: string;
  label: string;
  index: string;
  icon: LucideIcon;
};

const nav: ClubNav[] = [
  { href: "/social", label: "The Floor", index: "01", icon: Radio },
  { href: "/social/vibematch", label: "VibeMatch", index: "02", icon: Heart },
  { href: "/social/moments", label: "Moments", index: "03", icon: Sparkles },
  { href: "/social/underground", label: "Underground", index: "04", icon: Disc3 },
  { href: "/social/battles", label: "Battles", index: "05", icon: Swords },
  { href: "/social/moodsync", label: "MoodSync", index: "06", icon: Moon },
  { href: "/social/soundclash", label: "SoundClash", index: "07", icon: Trophy },
  { href: "/social/messages", label: "Messages", index: "08", icon: MessageSquare },
  { href: "/social/points", label: "VibePoints", index: "09", icon: Star },
];

const secondary: ClubNav[] = [
  { href: "/social/rooms", label: "Booths", index: "10", icon: Users },
  { href: "/social/events", label: "Events", index: "11", icon: CalendarDays },
];

export function ClubShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { level, levelTitle, xp, progress, unread } = useSocial();
  const known = [...nav, ...secondary].map((item) => item.href);

  const isActive = (href: string) => {
    if (href === "/social") {
      return pathname === "/social" || (pathname.startsWith("/social/") && !known.some((item) => item !== "/social" && pathname.startsWith(item)));
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div>
      {/* Masthead ------------------------------------------------- */}
      <header className="border-b-2 border-espresso/25 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/social" className="group flex min-w-0 items-center gap-2.5" aria-label="VibeRooms floor">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-espresso/25 bg-lime text-espresso shadow-stamp">
              <VibeRoomsMark className="h-6 w-6" />
            </span>
            <span className="min-w-0">
              <span className="display block text-[24px] leading-none text-espresso transition-colors group-hover:text-rose">
                VibeRooms
                <span className="text-rose">.</span>
              </span>
              <span className="mt-1 block text-[7.5px] font-extrabold uppercase tracking-[0.22em] text-espresso/45">
                Backstage pass · Est. Lagos
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href="/social/points"
              className="press hidden h-9 items-center gap-2 border border-espresso/20 bg-paper-50 px-2.5 sm:flex"
              aria-label={`${xp.toLocaleString()} VibePoints. Level ${level}, ${levelTitle}`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-espresso text-[9px] font-extrabold text-paper">
                {level}
              </span>
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.1em] text-espresso/60 md:inline">
                {levelTitle}
              </span>
              <XpMeter value={progress} className="w-16" />
              <span className="folio text-[11px] text-espresso">{formatCount(xp)} XP</span>
            </Link>
            <Link
              href="/social/messages"
              aria-label="Club messages"
              className="press flex h-9 w-9 items-center justify-center border border-espresso/20 bg-paper-50 text-espresso/65 hover:border-espresso/50 hover:text-espresso"
            >
              <MessageSquare className="h-4 w-4" />
            </Link>
            <Link
              href="/social/notifications"
              aria-label={`Club notifications${unread ? `, ${unread} unread` : ""}`}
              className="press relative flex h-9 w-9 items-center justify-center border border-espresso/20 bg-paper-50 text-espresso/65 hover:border-espresso/50 hover:text-espresso"
            >
              <Bell className="h-4 w-4" />
              {unread ? (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-paper bg-rose px-1 text-[8px] font-extrabold text-paper">
                  {unread}
                </span>
              ) : null}
            </Link>
            <Link
              href="/social/events"
              aria-label="Club events"
              className="press hidden h-9 w-9 items-center justify-center border border-espresso/20 bg-paper-50 text-espresso/65 hover:border-espresso/50 hover:text-espresso sm:flex"
            >
              <CalendarDays className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Ticket spine --------------------------------------------- */}
      <nav
        aria-label="VibeRooms sections"
        className="club-rail -mx-4 mt-3 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-wrap lg:overflow-visible"
      >
        {[...nav, ...secondary].map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "press group flex h-9 shrink-0 items-center gap-1.5 border px-2.5 text-[10px] font-extrabold uppercase tracking-[0.06em]",
                active
                  ? "border-espresso bg-espresso text-paper shadow-stamp"
                  : "border-espresso/15 bg-paper-50 text-espresso/55 hover:border-espresso/40 hover:text-espresso",
              )}
            >
              <span className={cn("folio text-[9px]", active ? "text-lime" : "text-rose/70")}>{item.index}</span>
              <Icon className="h-3 w-3" />
              {item.label}
            </Link>
          );
        })}
        <span className="ml-auto hidden shrink-0 items-center gap-1.5 pl-2 text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/30 lg:flex">
          Members only · since 2024
        </span>
      </nav>

      <div className="pt-6">{children}</div>
    </div>
  );
}
