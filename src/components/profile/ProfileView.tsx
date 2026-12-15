"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Crown,
  Flame,
  Headphones,
  Heart,
  MapPin,
  Mic2,
  Sparkles,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { TrackList } from "@/components/cards/TrackRow";
import { ShareButton } from "@/components/ui/ShareButton";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { Badge } from "@/components/ui/primitives";
import { useLibrary } from "@/components/providers/LibraryProvider";
import { useSocial } from "@/components/providers/SocialProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { XpMeter } from "@/components/social/club/ClubUI";
import {
  formatCount,
  getArtist,
  getTrack,
  playlists,
  type Track,
} from "@/lib/data";
import { rankedMatches } from "@/lib/social/data";
import { cn, pluralize } from "@/lib/utils";

const WAITLIST_KEY = "happychordz.waitlist.v1";

const identityNames: Record<string, string> = {
  "Dream Pop": "Reverb romantic",
  "Afro-fusion": "Golden-hour local",
  Hyperpop: "Sugar-rush maximalist",
  "Neo-Soul": "Warm-room listener",
  "Ambient R&B": "Slow-bloom thinker",
  "Indie Electronic": "After-hours optimist",
  "Jazz-Hop": "Crate-digging romantic",
  Highlife: "Horn-section regular",
  Alté: "Off-centre pop kid",
  Underground: "Basement loyalist",
};

export function ProfileView() {
  const { liked, recents, followed, saved } = useLibrary();
  const { xp, level, levelTitle, progress, follows } = useSocial();
  const { pushToast } = useToast();
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(WAITLIST_KEY)) setJoined(true);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const likedTracks = useMemo(
    () => liked.map((id) => getTrack(id)).filter((track): track is Track => Boolean(track)),
    [liked],
  );
  const recentTracks = useMemo(
    () => recents.map((id) => getTrack(id)).filter((track): track is Track => Boolean(track)),
    [recents],
  );
  const followedArtists = followed.map((id) => getArtist(id)).filter(Boolean);
  const savedPlaylists = playlists.filter((playlist) => saved.includes(playlist.id));

  const genreMix = useMemo(() => {
    const counts = new Map<string, number>();
    [...likedTracks, ...recentTracks].forEach((track) => {
      counts.set(track.genre, (counts.get(track.genre) ?? 0) + 1);
    });
    const total = [...counts.values()].reduce((sum, value) => sum + value, 0) || 1;
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, percent: Math.round((count / total) * 100) }));
  }, [likedTracks, recentTracks]);

  const topArtists = useMemo(() => {
    const counts = new Map<string, number>();
    [...likedTracks, ...recentTracks].forEach((track) => {
      counts.set(track.artistId, (counts.get(track.artistId) ?? 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => getArtist(id))
      .filter(Boolean)
      .slice(0, 6);
  }, [likedTracks, recentTracks]);

  const identity = identityNames[genreMix[0]?.genre ?? ""] ?? "Open-eared explorer";
  const minutes = liked.length * 37 + recents.length * 11 + 480;

  const joinWaitlist = (event: FormEvent) => {
    event.preventDefault();
    const clean = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      pushToast({
        title: "That email looks off",
        description: "Try name@domain.com.",
        accent: "coral",
      });
      return;
    }
    try {
      window.localStorage.setItem(WAITLIST_KEY, clean);
    } catch {
      /* still confirm in-session */
    }
    setJoined(true);
    setEmail("");
    pushToast({
      title: "You are on the list",
      description: "Happychordz+ invitations go out in waves.",
      accent: "gold",
    });
  };

  return (
    <div className="space-y-9">
      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10 p-5 sm:p-8 lg:p-10"
        style={{
          background:
            "radial-gradient(85% 130% at 90% -5%, rgba(255,200,87,0.17), transparent 55%), radial-gradient(65% 100% at 0% 105%, rgba(255,107,157,0.14), transparent 55%), #191426",
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.14] mix-blend-overlay" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end">
          <div className="relative shrink-0">
            <div className="relative flex h-[112px] w-[112px] items-center justify-center rounded-full border border-cream/20 bg-gradient-to-br from-pink via-violet to-aqua font-display text-4xl font-bold text-ink-950 shadow-lift sm:h-[136px] sm:w-[136px] sm:text-5xl">
              AO
            </div>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-cream/20 bg-ink-950/85 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-gold backdrop-blur-md">
              listener no. 0042
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">
                <Crown className="h-3 w-3" /> Founding listener
              </Badge>
              <Badge tone="aqua">
                <BadgeCheck className="h-3 w-3" /> Verified
              </Badge>
            </div>
            <h1 className="mt-3 flex flex-wrap items-center gap-2 font-display text-[clamp(34px,5.4vw,58px)] font-bold leading-[0.94] tracking-tightest text-cream">
              Ada Okafor
            </h1>
            <p className="mt-1.5 text-[12px] text-secondary">@adaonrepeat · Lagos, NG</p>
            <p className="mt-3 max-w-[520px] text-[13px] leading-relaxed text-secondary">
              Professional over-listener. I make the auxiliary cable my personality. Currently
              deep in {genreMix[0]?.genre ?? "everything at once"}, with a soft spot for songs that
              take their time.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <ShareButton path="/profile" label="Share profile" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/10 px-3 py-2 text-[12px] uppercase tracking-[0.13em] text-secondary">
                <CalendarDays className="h-3 w-3" />
                Listening since 2024
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:w-[250px]">
            {[
              { label: "Minutes", value: formatCount(minutes), icon: Headphones, color: "#35D6C5" },
              { label: "Liked", value: liked.length, icon: Heart, color: "#FF6B6B" },
              { label: "Following", value: followed.length, icon: Mic2, color: "#C4F36B" },
              { label: "Saved", value: saved.length, icon: Sparkles, color: "#FFC857" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl border border-cream/[0.08] bg-ink-950/35 px-3 py-2.5"
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: stat.color }} />
                  <p className="mt-1.5 font-display text-lg font-semibold tabular-nums text-cream">
                    {stat.value}
                  </p>
                  <p className="text-[12px] uppercase tracking-[0.13em] text-secondary">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* VibeRooms pass ------------------------------------------- */}
      <section className="grid gap-3 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="ticket border border-espresso/20 bg-paper-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.18em] text-rose">
              <Sparkles className="h-3 w-3" /> VibeRooms · backstage pass
            </p>
            <Link
              href="/social"
              className="inline-flex items-center gap-1 text-[12px] font-extrabold uppercase tracking-[0.12em] text-secondary hover:text-espresso"
            >
              Enter the club <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-display text-[26px] leading-none text-espresso">
                Level {level} · {levelTitle}
              </p>
              <p className="mt-1 text-[12px] text-secondary">
                {formatCount(xp)} XP · {follows.length} club members followed
              </p>
            </div>
            <div className="min-w-[150px]">
              <XpMeter value={progress} className="w-full" />
              <p className="mt-1 text-right text-[12px] uppercase tracking-[0.1em] text-secondary">
                {formatCount(Math.max(0, (3000 - xp)))} XP to trendsetter
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-espresso/10 pt-3">
            <Link
              href="/social/points"
              className="press inline-flex h-7 items-center gap-1.5 border border-espresso/15 px-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-secondary hover:border-espresso/40 hover:text-espresso"
            >
              VibePoints <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
            <Link
              href="/social/moments"
              className="press inline-flex h-7 items-center gap-1.5 border border-espresso/15 px-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-secondary hover:border-espresso/40 hover:text-espresso"
            >
              Moments <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
            <Link
              href="/social/battles"
              className="press inline-flex h-7 items-center gap-1.5 border border-espresso/15 px-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-secondary hover:border-espresso/40 hover:text-espresso"
            >
              Battles <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
          </div>
        </div>

        <Link
          href="/social/vibematch"
          className="group flex items-center gap-3.5 border border-espresso/20 bg-paper-50 p-4 transition-colors hover:border-rose/50"
        >
          <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-rose/50 bg-rose/10">
            <span className="font-display text-[17px] leading-none text-rose">
              {rankedMatches()[0]?.match.score ?? 94}%
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-extrabold uppercase tracking-[0.16em] text-rose">
              Your top VibeMatch
            </span>
            <span className="mt-0.5 block truncate font-display text-[17px] leading-tight text-cream group-hover:text-rose">
              {rankedMatches()[0]?.person.name}
            </span>
            <span className="mt-0.5 block truncate text-[12px] text-secondary">
              {rankedMatches()[0]?.match.sharedGenres.slice(0, 2).join(" · ") || "Same frequency"}
            </span>
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-secondary group-hover:text-rose" />
        </Link>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr] xl:items-start">
        <div className="space-y-6">
          <section className="rounded-panel border border-cream/[0.08] bg-cream/[0.02] p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                  Listening identity
                </p>
                <h2 className="mt-1.5 font-display text-[26px] font-semibold leading-none tracking-[-0.04em] text-cream">
                  {identity}
                </h2>
              </div>
              <Link
                href="/moodmatch"
                className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
              >
                Refine it
                <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {genreMix.length ? (
                genreMix.map((entry, index) => (
                  <div key={entry.genre}>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="flex items-center gap-2 text-cream/65">
                        <span className="font-display text-[12px] tabular-nums text-secondary">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {entry.genre}
                      </span>
                      <span className="tabular-nums text-secondary">{entry.percent}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream/[0.08]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${entry.percent}%`,
                          background:
                            index === 0
                              ? "linear-gradient(90deg, #FF6B6B, #FFC857)"
                              : index === 1
                                ? "linear-gradient(90deg, #8B7CFF, #35D6C5)"
                                : "linear-gradient(90deg, #C4F36B, #35D6C5)",
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[12px] text-secondary">
                  Like a few songs and your taste profile appears here.
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-cream/[0.06] pt-4 text-[12px] text-secondary">
              <span className="flex items-center gap-1.5">
                <Flame className="h-3 w-3 text-coral" />12-day listening streak
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3" />
                {pluralize(followedArtists.length, "artist")} in your orbit
              </span>
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Artists you keep returning to
              </p>
              <Link
                href="/artists"
                className="text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
              >
                All artists
              </Link>
            </div>
            {topArtists.length ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
                {topArtists.map((artist) =>
                  artist ? <ArtistCard key={artist.id} artist={artist} align="center" /> : null,
                )}
              </div>
            ) : (
              <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-6 text-center text-[12px] text-secondary">
                Your top artists appear once you start listening.
              </div>
            )}
          </section>

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Your latest activity
              </p>
              {recentTracks.length ? (
                <PlayCollectionButton
                  tracks={recentTracks}
                  label="Replay recent"
                  playingLabel="Pause"
                  size="sm"
                  variant="outline"
                />
              ) : null}
            </div>
            {recentTracks.length ? (
              <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
                <TrackList list={recentTracks.slice(0, 5)} header={false} showAlbum />
              </div>
            ) : (
              <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-6 text-center text-[12px] text-secondary">
                Press play somewhere to start your history.
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="on-dark relative overflow-hidden rounded-panel border border-gold/20 bg-gradient-to-br from-[#241A10] to-[#171426] p-4">
            <div className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-gold/20 blur-2xl" />
            <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-gold">
              <Crown className="h-3 w-3" />
              Happychordz+
            </p>
            <h2 className="mt-2 font-display text-[22px] font-semibold leading-tight tracking-[-0.03em] text-cream">
              The quiet room upstairs.
            </h2>
            <p className="mt-2 text-[12px] leading-relaxed text-secondary">
              Lossless audio, artist-only rooms and early access to drops. Invitations go out in
              waves.
            </p>
            {joined ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-lime/25 bg-lime/10 px-3 py-2.5 text-[12px] text-leaf">
                <BadgeCheck className="h-3.5 w-3.5" />
                You&apos;re on the list.
              </div>
            ) : (
              <form onSubmit={joinWaitlist} className="mt-4 space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@domain.com"
                  aria-label="Email for the Happychordz+ waitlist"
                  className="h-10 w-full rounded-xl border border-cream/15 bg-ink-950/45 px-3 text-[12px] text-cream placeholder:text-secondary focus:border-gold/40 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gold text-[12px] font-semibold text-ink-950 transition-colors hover:bg-[#ffd98f]"
                >
                  Join the waitlist
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <p className="text-[12px] leading-relaxed text-secondary">
                  Demo form — the email is stored on this device only.
                </p>
              </form>
            )}
          </section>

          <section className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Saved mixes
              </p>
              <Link
                href="/library"
                className="text-[12px] uppercase tracking-[0.12em] text-secondary hover:text-cream"
              >
                Library
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {savedPlaylists.slice(0, 3).map((playlist) => (
                <Link
                  key={playlist.id}
                  href={`/playlists/${playlist.id}`}
                  className="group flex items-center gap-2.5 rounded-xl px-1 py-1.5 transition-colors hover:bg-cream/[0.04]"
                >
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg">
                    <CoverArt theme={playlist.theme} title={playlist.title} seed={playlist.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] text-cream/70 group-hover:text-cream">
                      {playlist.title}
                    </p>
                    <p className="truncate text-[12px] text-secondary">{playlist.tag}</p>
                  </div>
                  <ArrowUpRight className="h-3 w-3 text-secondary" />
                </Link>
              ))}
              {!savedPlaylists.length ? (
                <p className="text-[12px] text-secondary">No saved mixes yet.</p>
              ) : null}
            </div>
          </section>

          <section className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Account
            </p>
            <dl className="mt-2 space-y-1.5 text-[12px]">
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Plan</dt>
                <dd className="text-cream/65">Listener</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Region</dt>
                <dd className="text-cream/65">Nigeria</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Joined</dt>
                <dd className="text-cream/65">March 2024</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-secondary">Catalog</dt>
                <dd className="text-cream/65">Demo</dd>
              </div>
            </dl>
          </section>

          <div className="flex items-center justify-between gap-2 rounded-panel border border-cream/[0.07] px-4 py-3">
            <p className="text-[12px] leading-relaxed text-secondary">
              Signed in as ada@happychordz.fm
            </p>
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full bg-lime")} />
          </div>
        </aside>
      </div>
    </div>
  );
}
