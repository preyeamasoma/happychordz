"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  Disc3,
  Home,
  Library,
  ListMusic,
  Mic2,
  Plus,
  Search,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { VibeRoomsMark } from "@/components/brand/VibeRoomsMark";
import { Equalizer, WaveMark } from "@/components/ui/primitives";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { getArtist } from "@/lib/data";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  accent?: string;
  live?: boolean;
  count?: string;
};

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Listen",
    items: [
      { href: "/", label: "Front page", icon: Home },
      { href: "/explore", label: "Explore", icon: Compass },
      { href: "/albums", label: "Albums", icon: Disc3 },
      { href: "/search", label: "Search", icon: Search },
      { href: "/moodmatch", label: "MoodMatch", icon: Sparkles, accent: "text-clay" },
    ],
  },
  {
    label: "Yours",
    items: [
      { href: "/library", label: "Library", icon: Library },
      { href: "/playlists", label: "Playlists", icon: ListMusic },
    ],
  },
  {
    label: "Rooms & people",
    items: [
      { href: "/social", label: "VibeRooms", icon: Mic2, live: true },
      { href: "/artists", label: "Artists", icon: Mic2 },
      { href: "/profile", label: "Profile", icon: UserRound },
    ],
  },
];

export function SidebarContents({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { current, isPlaying } = usePlayer();
  const artist = current ? getArtist(current.artistId) : null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex h-full flex-col">
      <Link
        href="/"
        onClick={onNavigate}
        className="group block px-1"
        aria-label="Happychordz home"
      >
        <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.26em] text-espresso/40">
          <span className="h-px w-5 bg-espresso/30" aria-hidden="true" />
          Est. Lagos
        </div>
        <div className="mt-1.5 flex items-end justify-between">
          <span className="display text-[25px] leading-none text-espresso">
            happychordz<span className="text-rose">.</span>
          </span>
          <span className="mb-0.5 flex h-7 w-7 items-center justify-center rounded-[4px] bg-espresso text-lime transition-transform duration-300 group-hover:rotate-[-6deg]">
            <WaveMark className="h-[11px] scale-90" />
          </span>
        </div>
      </Link>

      <nav className="mt-8 flex flex-1 flex-col gap-6">
        {groups.map((group, groupIndex) => (
          <div key={group.label}>
            <div className="mb-2 flex items-center gap-2 px-1">
              <span className="folio text-[9px] text-clay">
                {String(groupIndex + 1).padStart(2, "0")}
              </span>
              <span className="eyebrow text-[8.5px] text-espresso/35">{group.label}</span>
              <span className="h-px flex-1 bg-espresso/12" aria-hidden="true" />
            </div>
            <ul>
              {group.items.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                const isRooms = item.href === "/social";
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-2.5 rounded-[5px] px-2 py-[9px] text-[13px] transition-all duration-200",
                        active
                          ? "bg-lime font-bold text-espresso"
                          : "font-medium text-espresso/55 hover:bg-espresso/[0.045] hover:text-espresso",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 bg-rose transition-opacity",
                          active ? "opacity-100" : "opacity-0",
                        )}
                        aria-hidden="true"
                      />
                      {isRooms ? (
                        <VibeRoomsMark
                          className={cn(
                            "h-[17px] w-[17px] shrink-0",
                            active ? "text-espresso" : "text-rose",
                          )}
                          live={false}
                        />
                      ) : (
                        <Icon
                          className={cn(
                            "h-[16px] w-[16px] shrink-0",
                            active
                              ? "text-espresso"
                              : item.accent ?? "text-espresso/40 group-hover:text-espresso/75",
                          )}
                          strokeWidth={active ? 2.2 : 1.7}
                        />
                      )}
                      <span className="flex-1">{item.label}</span>
                      {isRooms ? (
                        <span className="flex items-center gap-1 rounded-[3px] border border-rose/45 px-1 py-[1px] text-[8px] font-extrabold uppercase tracking-[0.1em] text-rose">
                          <span className="relative flex h-1 w-1">
                            <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-rose" />
                            <span className="relative inline-flex h-1 w-1 rounded-full bg-rose" />
                          </span>
                          Live
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {/* VibeRooms invitation — the flagship gets its own block */}
        <Link
          href="/social"
          onClick={onNavigate}
          className="group relative overflow-hidden rounded-[8px] border border-espresso/15 bg-espresso px-3.5 py-3 text-paper transition-transform duration-300 hover:-translate-y-0.5"
        >
          <div
            className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-rose/30 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex items-center justify-between">
            <span className="eyebrow text-[8px] text-lime/70">Open booths</span>
            <VibeRoomsMark className="h-4 w-4 text-rose" />
          </div>
          <p className="relative mt-2 text-[13.5px] font-bold leading-snug">
            Listen together,
            <br />
            right now.
          </p>
          <p className="relative mt-1 text-[10.5px] text-paper/50">
            6 rooms live · 4,812 listening
          </p>
          <span className="relative mt-2.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-lime">
            Enter rooms
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </Link>

        <div className="px-0.5">
          <Link
            href="/playlists"
            onClick={onNavigate}
            className="group flex items-center justify-between rounded-[4px] px-1 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-espresso/30 transition-colors hover:text-espresso/70"
          >
            Saved playlists
            <Plus className="h-3 w-3" />
          </Link>
          <div className="mt-1">
            {[
              ["midnight-lagos", "Midnight in Lagos"],
              ["soft-static", "Soft Static"],
              ["sunday-reset", "Sunday Reset"],
            ].map(([id, name], index) => (
              <Link
                key={id}
                href={`/playlists/${id}`}
                onClick={onNavigate}
                className="flex items-center gap-2 rounded-[4px] px-1 py-1.5 text-[11.5px] text-espresso/45 transition-colors hover:bg-espresso/[0.04] hover:text-espresso"
              >
                <span className="folio text-[9px] text-espresso/25">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{name}</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="mt-5 space-y-2.5">
        {current ? (
          <Link
            href="/social"
            onClick={onNavigate}
            className="group block rounded-[6px] border border-espresso/15 bg-paper/60 px-3 py-2.5 transition-colors hover:border-espresso/35"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[8px] font-extrabold uppercase tracking-[0.16em] text-coral">
                <Equalizer paused={!isPlaying} className="h-2.5" />
                {isPlaying ? "On air" : "Paused"}
              </span>
              <ArrowUpRight className="h-3 w-3 text-espresso/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
            <p className="mt-1.5 truncate text-[12px] font-bold text-espresso">{current.title}</p>
            <p className="truncate text-[10.5px] text-espresso/45">{artist?.name}</p>
          </Link>
        ) : null}

        <div className="rounded-[6px] border border-espresso/15 bg-lime/60 px-3 py-2.5">
          <p className="flex items-center justify-between text-[8px] font-extrabold uppercase tracking-[0.18em] text-leaf">
            Plus
            <span className="folio text-[10px]">+</span>
          </p>
          <p className="mt-1 text-[11.5px] font-bold leading-snug text-espresso">
            Lossless, offline and room hosting.
          </p>
          <Link
            href="/profile#membership"
            onClick={onNavigate}
            className="press mt-2 inline-flex h-7 items-center gap-1 rounded-[4px] bg-espresso px-2.5 text-[10px] font-bold text-paper"
          >
            See plans
            <ArrowUpRight className="h-2.5 w-2.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] overflow-y-auto hide-scrollbar border-r border-espresso/12 bg-paper px-4 pb-[calc(var(--player-h)+1rem)] pt-6 lg:block">
      <div className="flex min-h-full flex-col">
        <SidebarContents />
      </div>
    </aside>
  );
}
