"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  BadgeCheck,
  Disc3,
  Headphones,
  Plus,
  Radar,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { PlayToggle } from "@/components/ui/PlayToggle";
import { FollowButton } from "@/components/ui/FollowButton";
import { useSocial } from "@/components/providers/SocialProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Badge, Stamp } from "@/components/ui/primitives";
import {
  artistAlbums,
  artistTracks,
  formatCount,
  getAlbum,
  getArtist,
  getTrack,
  undergroundTracks,
} from "@/lib/data";
import {
  fallbackTheme,
  getPerson,
  emergingActs,
  undergroundPicks as seededPicks,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, ClubStat, PersonBadge, ScoreBar } from "./ClubUI";

export function UndergroundView() {
  const {
    hasUndergroundVote,
    voteUnderground,
    undergroundSubmissions,
    submitUnderground,
    isSaved,
    saveDiscovery,
  } = useSocial();
  const { pushToast } = useToast();
  const [trackId, setTrackId] = useState(undergroundTracks[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [openForm, setOpenForm] = useState(false);

  const picks = useMemo(() => {
    return [...undergroundSubmissions, ...seededPicks]
      .map((pick) => ({ ...pick, total: pick.votes + (hasUndergroundVote(pick.id) ? 1 : 0) }))
      .sort((a, b) => b.total - a.total);
  }, [seededPicks, undergroundSubmissions, hasUndergroundVote]);

  const featured = picks[0];
  const featuredTrack = featured ? getTrack(featured.trackId) : undefined;
  const featuredArtist = featuredTrack ? getArtist(featuredTrack.artistId) : undefined;
  const featuredAlbum = featuredTrack ? getAlbum(featuredTrack.albumId) : undefined;
  const maxVotes = picks[0]?.total ?? 1;

  const submit = () => {
    if (!note.trim() || !trackId) return;
    submitUnderground(trackId, note);
    pushToast({
      title: "Gem submitted",
      description: "The club will vote on it this week. +35 VibePoints.",
      accent: "aqua",
    });
    setNote("");
    setOpenForm(false);
  };

  return (
    <div className="space-y-10">
      {/* Hero ------------------------------------------------------ */}
      <section className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 p-5 sm:p-8">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
        <div className="pointer-events-none absolute -left-20 -top-20 h-[300px] w-[300px] rounded-full bg-lime/10 blur-[100px]" aria-hidden="true" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Stamp className="border-lime text-lime">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-lime" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
                </span>
                Weekly radar
              </Stamp>
              <span className="folio text-[10px] text-paper/50">Week 50 · 2026</span>
            </div>
            <h1 className="display mt-3 text-[clamp(44px,7.6vw,92px)] leading-[0.84] text-paper">
              The
              <br />
              <span className="text-lime">Underground.</span>
            </h1>
            <p className="mt-4 max-w-[520px] text-[13px] leading-relaxed text-paper/65">
              Small audiences, large feelings. A corner of the club reserved for artists who have
              not been discovered yet — and the listeners who find them first.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOpenForm((open) => !open)}
                className="press inline-flex h-10 items-center gap-2 bg-lime px-4 text-[12px] font-bold text-espresso hover:bg-lime/90"
              >
                {openForm ? <ArrowUp className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {openForm ? "Close submission" : "Submit a hidden gem"}
              </button>
              <Link href="/artists" className="press inline-flex h-10 items-center gap-2 border border-paper/30 px-4 text-[12px] font-bold text-paper/80 hover:border-paper/60 hover:text-paper">
                Browse artists <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Featured pick */}
          {featuredTrack ? (
            <div className="relative">
              <span className="display pointer-events-none absolute -left-4 -top-8 select-none text-[92px] leading-none text-paper/[0.06]" aria-hidden="true">
                01
              </span>
              <div className="relative flex gap-3 border border-paper/20 bg-paper/[0.04] p-3 backdrop-blur-sm">
                <div className="h-24 w-24 shrink-0 overflow-hidden border border-paper/20">
                  <CoverArt theme={featuredAlbum?.theme ?? fallbackTheme} title={featuredTrack.title} seed={featuredTrack.id} meta />
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-lime">This week&apos;s radar pick</p>
                  <p className="mt-1 truncate text-[17px] font-extrabold leading-tight text-paper">{featuredTrack.title}</p>
                  <p className="truncate text-[10px] text-paper/55">{featuredArtist?.name}</p>
                  <p className="mt-1.5 line-clamp-2 text-[9.5px] leading-snug text-paper/60">{featured.note}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <PlayToggle track={featuredTrack} list={artistTracks(featuredArtist?.id ?? "")} size="sm" variant="cream" />
                    <span className="folio text-[10px] text-paper/50">{featured.total} boosts</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="relative mt-7 grid grid-cols-2 gap-2 border-t border-paper/15 pt-4 sm:grid-cols-4">
          {[
            { label: "Gems this week", value: String(picks.length).padStart(2, "0") },
            { label: "Emerging acts", value: String(emergingActs.length).padStart(2, "0") },
            { label: "Club boosts", value: formatCount(picks.reduce((sum, pick) => sum + pick.total, 0)) },
            { label: "Avg. audience", value: "412k" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-[7.5px] font-extrabold uppercase tracking-[0.16em] text-paper/45">{stat.label}</p>
              <p className="folio mt-1 text-[23px] leading-none text-paper">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Submission form ------------------------------------------ */}
      {openForm ? (
        <section className="ticket animate-ticket border-2 border-espresso/30 bg-lime p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-leaf">
            <Send className="h-3.5 w-3.5" /> Submit a hidden gem
          </p>
          <p className="mt-1 text-[11px] text-espresso/60">
            One record, one reason. The club votes; the top pick lands on next week&apos;s radar.
          </p>
          <div className="mt-3 grid gap-3 md:grid-cols-[0.8fr_1.2fr_auto] md:items-end">
            <label className="block">
              <span className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-espresso/50">The record</span>
              <select
                value={trackId}
                onChange={(event) => setTrackId(event.target.value)}
                className="mt-1 h-10 w-full border border-espresso/30 bg-paper px-2.5 text-[11.5px] font-bold text-espresso outline-none focus:border-espresso"
              >
                {undergroundTracks.map((track) => (
                  <option key={track.id} value={track.id}>
                    {track.title} — {getArtist(track.artistId)?.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-espresso/50">Why it deserves the club</span>
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Recorded in a stairwell. You can hear the room breathing."
                className="mt-1 h-10 w-full border border-espresso/30 bg-paper px-2.5 text-[11.5px] text-espresso outline-none placeholder:text-espresso/30 focus:border-espresso"
              />
            </label>
            <button type="button" onClick={submit} disabled={!note.trim()} className="press inline-flex h-10 items-center justify-center gap-1.5 bg-espresso px-4 text-[11px] font-bold text-paper disabled:opacity-40">
              Submit <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Emerging acts -------------------------------------------- */}
      <section>
        <ClubSection
          index="04"
          eyebrow="On the radar"
          title="Emerging acts, not algorithm filler"
          description="Fewer than a million monthly listeners. Every one of them earned the slot."
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {emergingActs.map((act) => {
            const artist = getArtist(act.artistId);
            if (!artist) return null;
            const album = artistAlbums(artist.id)[0];
            const topTrack = artistTracks(artist.id)[0];
            return (
              <article key={act.artistId} className="group border border-espresso/20 bg-paper-50">
                <div className="relative aspect-square overflow-hidden border-b border-espresso/20">
                  <CoverArt theme={album?.theme ?? fallbackTheme} title={artist.name} seed={artist.id} meta />
                  <span className="absolute left-2 top-2">
                    <Badge tone="neutral">{act.tag}</Badge>
                  </span>
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-1.5">
                    <Link href={`/artists/${artist.id}`} className="truncate text-[13px] font-extrabold text-espresso hover:text-rose">
                      {artist.name}
                    </Link>
                    {artist.verified ? <BadgeCheck className="h-3 w-3 shrink-0 text-clay" /> : null}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-leaf">
                    <TrendingUp className="h-2.5 w-2.5" /> {act.growth}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-espresso/55">{act.note}</p>
                  <p className="mt-2 text-[8.5px] font-bold uppercase tracking-[0.08em] text-espresso/35">
                    {formatCount(artist.monthlyListeners)} monthly
                  </p>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <FollowButton artistId={artist.id} size="sm" className="flex-1" />
                    {topTrack ? <PlayToggle track={topTrack} list={artistTracks(artist.id)} size="sm" variant="lime" /> : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Community picks ------------------------------------------ */}
      <section>
        <ClubSection
          index="04"
          eyebrow="Community picks"
          title="What the club found this week"
          description="Boosts are one per member. No repeat voting, no paid placement."
          action={
            <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-espresso/35">
              {picks.length} gems
            </span>
          }
        />
        <div className="mt-4 divide-y divide-espresso/12 border border-espresso/15 bg-paper-50">
          {picks.map((pick, index) => {
            const track = getTrack(pick.trackId);
            if (!track) return null;
            const album = getAlbum(track.albumId);
            const artist = getArtist(track.artistId);
            const submitter = getPerson(pick.submittedBy);
            const voted = hasUndergroundVote(pick.id);
            const saved = isSaved(track.id);
            return (
              <article key={pick.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
                <span className="folio w-6 shrink-0 text-[13px] text-rose">{String(index + 1).padStart(2, "0")}</span>
                <div className="h-14 w-14 shrink-0 overflow-hidden border border-espresso/20">
                  <CoverArt theme={album?.theme ?? fallbackTheme} title={track.title} seed={track.id} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-[12.5px] font-extrabold text-espresso">{track.title}</p>
                    <span className="text-[9.5px] text-espresso/40">{artist?.name}</span>
                    {pick.submittedBy === "you" ? <Badge tone="lime">yours</Badge> : null}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[10.5px] text-espresso/55">{pick.note}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.1em] text-espresso/35">
                    {submitter ? (
                      <>
                        <PersonBadge name={submitter.name} tone={submitter.tone} size="h-4 w-4" />
                        found by {submitter.name}
                      </>
                    ) : (
                      <>found by you</>
                    )}
                  </p>
                </div>
                <div className="flex w-full items-center gap-2 sm:w-[180px] sm:shrink-0">
                  <div className="min-w-0 flex-1">
                    <ScoreBar value={(pick.total / maxVotes) * 100} tone={voted ? "leaf" : "rose"} />
                    <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-espresso/40">{pick.total} boosts</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => voteUnderground(pick.id)}
                    aria-pressed={voted}
                    className={cn(
                      "press inline-flex h-8 shrink-0 items-center gap-1 border px-2 text-[9.5px] font-extrabold uppercase tracking-[0.08em]",
                      voted ? "border-leaf bg-leaf text-paper" : "border-espresso/25 text-espresso hover:border-espresso/60",
                    )}
                  >
                    <ArrowUp className="h-3 w-3" /> {voted ? "Boosted" : "Boost"}
                  </button>
                  <button
                    type="button"
                    onClick={() => saveDiscovery(track.id, pick.submittedBy)}
                    aria-label={saved ? "Remove saved discovery" : "Save discovery"}
                    className={cn(
                      "press flex h-8 w-8 shrink-0 items-center justify-center border",
                      saved ? "border-espresso bg-espresso text-paper" : "border-espresso/20 text-espresso/45 hover:border-espresso/50",
                    )}
                  >
                    <Disc3 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* How it works --------------------------------------------- */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Radar, title: "Curated by listeners", copy: "Gems are submitted by members, not labels. The weekly radar is the top boosted record." },
          { icon: Headphones, title: "Small rooms, real fans", copy: "Artists under a million monthly listeners get the front shelf and a direct line to the club." },
          { icon: Sparkles, title: "Recognition that compounds", copy: "Scouts earn VibePoints and the Trendsetter badge when a find breaks out of the underground." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="border border-espresso/15 bg-paper-50 p-4">
              <Icon className="h-4 w-4 text-rose" />
              <p className="mt-2.5 text-[12px] font-bold text-espresso">{item.title}</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-espresso/55">{item.copy}</p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <ClubStat label="Your saves" value={String(isSaved(featuredTrack?.id ?? "") ? 1 : 0)} note="this week" />
        <ClubStat label="Boost budget" value="1 / gem" note="one member, one vote" />
        <ClubStat label="Radar closes" value="Sun" note="23:59 local" />
        <ClubStat label="Next highlight" value="W51" note="Monday" />
      </section>
    </div>
  );
}
