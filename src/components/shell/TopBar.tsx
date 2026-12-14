"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Compass,
  Home,
  Library,
  Menu,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { VibeRoomsMark } from "@/components/brand/VibeRoomsMark";
import { Avatar, Kbd } from "@/components/ui/primitives";
import { formatCount, rooms } from "@/lib/data";
import { cn } from "@/lib/utils";

const labels: Record<string, string> = {
  "/": "Front page",
  "/explore": "Explore",
  "/albums": "Albums",
  "/search": "Search",
  "/library": "Library",
  "/playlists": "Playlists",
  "/artists": "Artists",
  "/moodmatch": "MoodMatch",
  "/social": "VibeRooms",
  "/profile": "Profile",
};

const notifications = [
  {
    id: "drop",
    title: "Lagos Afterglow is out now",
    body: "Ayo Kéyé · new EP",
    href: "/albums/lagos-afterglow",
    tone: "bg-clay",
    time: "2m",
  },
  {
    id: "room",
    title: "Afro House Rooftop is live",
    body: "EKLA is hosting · 3.1k listening",
    href: "/social/afro-house-rooftop",
    tone: "bg-rose",
    time: "18m",
  },
  {
    id: "recap",
    title: "Your week in sound",
    body: "42 tracks · 8 new artists",
    href: "/profile",
    tone: "bg-leaf",
    time: "1d",
  },
];

const liveRooms = rooms.filter((room) => room.isLive).length;
const listening = rooms.reduce((sum, room) => sum + room.listeners, 0);

export function TopBar({
  onOpenMenu,
  onOpenSearch,
}: {
  onOpenMenu: () => void;
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Strip the trailing slash so index pages (`/albums/`) aren't mistaken for
  // detail pages (`/albums/[id]/`) when `trailingSlash` is enabled.
  const section = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";

  const label = section.startsWith("/albums/")
    ? "Album"
    : section.startsWith("/playlists/")
      ? "Playlist"
      : section.startsWith("/artists/")
        ? "Artist"
        : section.startsWith("/social/")
          ? "Listening room"
          : labels[section] ?? "Happychordz";

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-espresso/12 bg-paper/95 supports-[backdrop-filter]:bg-paper/85 supports-[backdrop-filter]:backdrop-blur-sm">
      <div className="mx-auto flex h-[64px] max-w-[1600px] items-center gap-2 px-3 sm:h-[var(--topbar-h)] sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation"
          className="press flex h-10 w-10 items-center justify-center rounded-[5px] text-espresso/65 hover:bg-espresso/[0.06] hover:text-espresso lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 lg:w-[168px] lg:shrink-0">
          <p className="hidden text-[8px] font-bold uppercase tracking-[0.26em] text-espresso/30 sm:block">
            Happychordz
          </p>
          <p className="flex items-baseline gap-2 truncate text-[14.5px] font-bold tracking-[-0.02em] text-espresso">
            {label}
            <span className="folio hidden text-[9px] text-clay sm:inline">
              {pathname.startsWith("/social") ? "ROOMS" : "HC—01"}
            </span>
          </p>
        </div>

        <div className="flex min-w-0 flex-1 justify-center px-1 sm:px-4">
          <button
            type="button"
            onClick={onOpenSearch}
            className="press group flex h-10 w-full min-w-0 max-w-[420px] items-center gap-2.5 rounded-[6px] border border-espresso/20 bg-paper px-3 text-left shadow-[2px_2px_0_-1px_rgba(36,26,27,0.10)] hover:border-espresso/45"
            aria-label="Search Happychordz"
          >
            <Search className="h-4 w-4 shrink-0 text-espresso/40" />
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-espresso/40">
              Tracks, artists, rooms…
            </span>
            <span className="hidden items-center gap-0.5 sm:flex">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <Link
            href="/social"
            className="group hidden items-center gap-2 rounded-[5px] border border-rose/45 bg-rose/[0.07] px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-rose transition-colors hover:bg-rose hover:text-paper md:inline-flex"
            aria-label={`${liveRooms} live rooms, ${formatCount(listening)} listening`}
          >
            <VibeRoomsMark className="h-3.5 w-3.5" live={false} />
            {liveRooms} live
            <span className="h-3 w-px bg-rose/40 group-hover:bg-paper/30" aria-hidden="true" />
            <span className="tabular-nums">{formatCount(listening)}</span>
          </Link>

          <Link
            href="/moodmatch"
            className="press hidden items-center gap-1.5 rounded-[5px] border border-clay/40 px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-clay hover:bg-clay hover:text-paper lg:inline-flex"
          >
            <Sparkles className="h-3 w-3" />
            MoodMatch
          </Link>

          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                if (!notificationsOpen) setUnread(false);
              }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="press relative flex h-10 w-10 items-center justify-center rounded-[5px] text-espresso/60 hover:bg-espresso/[0.06] hover:text-espresso"
            >
              <Bell className="h-[17px] w-[17px]" />
              {unread ? (
                <span className="absolute right-[9px] top-[9px] h-1.5 w-1.5 rounded-full bg-rose ring-2 ring-paper" />
              ) : null}
            </button>

            {notificationsOpen ? (
              <div className="absolute right-0 top-11 w-[320px] animate-rise overflow-hidden rounded-[8px] border-2 border-espresso/20 bg-paper shadow-[6px_6px_0_-1px_rgba(36,26,27,0.18)]">
                <div className="flex items-center justify-between border-b border-espresso/12 px-3.5 py-2.5">
                  <p className="eyebrow text-[8.5px] text-espresso/45">Activity</p>
                  <span className="folio text-[9px] text-espresso/30">Today</span>
                </div>
                <div className="p-1">
                  {notifications.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setNotificationsOpen(false)}
                      className="flex items-start gap-2.5 rounded-[4px] px-2.5 py-2.5 transition-colors hover:bg-espresso/[0.05]"
                    >
                      <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0", item.tone)} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-bold text-espresso">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[10.5px] text-espresso/45">
                          {item.body}
                        </span>
                      </span>
                      <span className="pt-0.5 text-[9px] text-espresso/25">{item.time}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <Link
            href="/profile"
            className="group ml-0.5 flex items-center gap-2 rounded-[5px] p-1 pr-1 transition-colors hover:bg-espresso/[0.05] sm:pr-2"
            aria-label="My profile"
          >
            <span className="relative">
              <span className="absolute -inset-[3px] rounded-full border border-rose/60" aria-hidden="true" />
              <Avatar name="Ada Okafor" tone="#CB7087" className="relative h-7 w-7 text-[8.5px]" />
            </span>
            <span className="hidden text-[11.5px] font-bold text-espresso/70 sm:block">Ada</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", icon: "home" },
    { href: "/explore", label: "Explore", icon: "compass" },
    { href: "/social", label: "Rooms", icon: "rooms" },
    { href: "/search", label: "Search", icon: "search" },
    { href: "/library", label: "Library", icon: "library" },
  ] as const;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-espresso/20 bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto grid h-[var(--nav-h)] max-w-md grid-cols-5 items-end px-1.5">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const isRooms = item.icon === "rooms";

          if (isRooms) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                aria-label="VibeRooms"
                className="group relative flex flex-col items-center justify-end pb-1.5"
              >
                <span
                  className={cn(
                    "press -mt-6 flex h-[54px] w-[54px] items-center justify-center rounded-[10px] border-2 shadow-[4px_4px_0_-1px_rgba(36,26,27,0.22)]",
                    active
                      ? "border-espresso bg-espresso text-lime"
                      : "border-espresso/25 bg-paper text-rose group-hover:border-espresso/60",
                  )}
                >
                  <VibeRoomsMark className="h-[26px] w-[26px]" live={active} />
                </span>
                <span
                  className={cn(
                    "mt-1 text-[8.5px] font-extrabold uppercase leading-none tracking-[0.08em]",
                    active ? "text-espresso" : "text-espresso/45",
                  )}
                >
                  Rooms
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-full flex-col items-center justify-center gap-1 pb-2 transition-colors",
                active ? "text-espresso" : "text-espresso/40",
              )}
            >
              <MobileIcon name={item.icon} active={active} />
              <span className="text-[8.5px] font-bold uppercase tracking-[0.06em]">{item.label}</span>
              <span
                className={cn(
                  "h-[2px] w-4 bg-rose transition-opacity",
                  active ? "opacity-100" : "opacity-0",
                )}
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function MobileIcon({
  name,
  active,
}: {
  name: "home" | "compass" | "search" | "library";
  active: boolean;
}) {
  const stroke = active ? 2.3 : 1.7;
  const className = "h-[18px] w-[18px]";
  if (name === "home") return <Home className={className} strokeWidth={stroke} />;
  if (name === "compass") return <Compass className={className} strokeWidth={stroke} />;
  if (name === "search") return <Search className={className} strokeWidth={stroke} />;
  return <Library className={className} strokeWidth={stroke} />;
}
