"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Crown,
  Disc3,
  Plus,
  Send,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { useSocial } from "@/components/providers/SocialProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Badge, Stamp } from "@/components/ui/primitives";
import { formatCount, getAlbum, getArtist, getTrack, tracks, tracksFrom } from "@/lib/data";
import {
  clashWinners,
  fallbackTheme,
  getPerson,
  soundClashes,
  type ClashEntry,
  type SoundClash,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, PersonBadge, ScoreBar, TicketDivider } from "./ClubUI";

export function SoundClashView() {
  const { clashVote, voteClash, clashEntries, submitClashEntry } = useSocial();
  const { pushToast } = useToast();
  const [activeId, setActiveId] = useState(soundClashes[0].id);
  const [composing, setComposing] = useState(false);
  const [title, setTitle] = useState("");
  const [blurb, setBlurb] = useState("");
  const [picked, setPicked] = useState<string[]>([]);

  const clash = soundClashes.find((item) => item.id === activeId) ?? soundClashes[0];

  const entries = useMemo(() => {
    const mine = clashEntries.filter((entry) => entry.clashId === clash.id);
    return [...clash.entries, ...mine]
      .map((entry) => ({ ...entry, total: entry.votes + (clashVote(clash.id) === entry.id ? 1 : 0) }))
      .sort((a, b) => b.total - a.total);
  }, [clash, clashEntries, clashVote]);

  const winner = entries[0];
  const maxVotes = winner?.total ?? 1;
  const myVote = clashVote(clash.id);
  const totalVotes = entries.reduce((sum, entry) => sum + entry.total, 0);

  const togglePick = (trackId: string) => {
    setPicked((prev) => {
      if (prev.includes(trackId)) return prev.filter((id) => id !== trackId);
      if (prev.length >= 4) return prev;
      return [...prev, trackId];
    });
  };

  const submit = () => {
    if (!title.trim() || picked.length < 2) return;
    submitClashEntry(clash.id, { title, blurb, trackIds: picked });
    pushToast({
      title: "Mix entered",
      description: `${clash.title} · the club can vote now. +40 VibePoints.`,
      accent: "gold",
    });
    setTitle("");
    setBlurb("");
    setPicked([]);
    setComposing(false);
  };

  return (
    <div className="space-y-9">
      {/* Masthead ------------------------------------------------- */}
      <header>
        <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
          <span className="folio text-[11px] text-rose">07</span>
          <span className="h-px w-6 bg-espresso/25" />
          SoundClash · four tracks, one argument
        </p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <h1 className="display text-[clamp(42px,7.4vw,88px)] leading-[0.86] text-espresso">
            Build the mix.
            <br />
            <span className="text-rose">Win the room.</span>
          </h1>
          <p className="lede max-w-[470px]">
            A theme drops every week. Curate four records that answer it, enter your mix, and let
            the club vote. Winners take the badge and the next theme.
          </p>
        </div>
      </header>

      {/* Clash selector ------------------------------------------- */}
      <section className="club-rail flex gap-2 overflow-x-auto pb-1">
        {soundClashes.map((item) => {
          const active = item.id === clash.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              aria-pressed={active}
              className={cn(
                "press flex shrink-0 items-center gap-2 border px-3 py-2 text-left",
                active
                  ? "border-espresso bg-espresso text-paper"
                  : "border-espresso/20 bg-paper-50 text-espresso/60 hover:border-espresso/50",
              )}
            >
              <Trophy className={cn("h-3.5 w-3.5", active ? "text-lime" : "text-rose")} />
              <span>
                <span className="block text-[11px] font-extrabold leading-tight">{item.title}</span>
                <span className={cn("block text-[8px] uppercase tracking-[0.1em]", active ? "text-paper/50" : "text-espresso/40")}>
                  {item.entries.length} entries · closes in {item.closesInHours}h
                </span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Current clash hero --------------------------------------- */}
      <section className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 p-5 sm:p-7">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
        <div className="relative grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Stamp className="border-lime text-lime">
                <Sparkles className="h-3 w-3" /> Theme live
              </Stamp>
              <Badge tone="neutral">{clash.theme}</Badge>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-paper/50">
                {formatCount(totalVotes)} votes · {entries.length} mixes
              </span>
            </div>
            <h2 className="display mt-3 text-[clamp(32px,5.4vw,58px)] leading-[0.92] text-paper">{clash.title}</h2>
            <p className="mt-2 max-w-[540px] text-[12.5px] leading-relaxed text-paper/65">{clash.prompt}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setComposing((open) => !open)}
                className="press inline-flex h-10 items-center gap-2 bg-lime px-4 text-[12px] font-bold text-espresso hover:bg-lime/90"
              >
                {composing ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {composing ? "Close builder" : "Enter a mix"}
              </button>
              {winner ? (
                <PlayCollectionButton tracks={tracksFrom(entries[0].trackIds)} label="Play the leader" variant="cream" />
              ) : null}
            </div>
          </div>

          {/* Leader card */}
          {winner ? (
            <div className="border border-paper/20 bg-paper/[0.04] p-3 backdrop-blur-sm">
              <p className="flex items-center justify-between text-[8px] font-extrabold uppercase tracking-[0.16em] text-lime">
                <span className="inline-flex items-center gap-1"><Crown className="h-3 w-3" /> Currently winning</span>
                <span className="text-paper/45">{Math.round((winner.total / totalVotes) * 100)}%</span>
              </p>
              <p className="mt-1.5 text-[16px] font-extrabold leading-tight text-paper">{winner.title}</p>
              <p className="mt-1 line-clamp-2 text-[9.5px] leading-snug text-paper/60">{winner.blurb}</p>
              <div className="mt-2.5 flex -space-x-1.5">
                {winner.trackIds.slice(0, 4).map((id) => {
                  const track = getTrack(id);
                  const album = track ? getAlbum(track.albumId) : undefined;
                  return (
                    <span key={id} className="h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 border-espresso">
                      <CoverArt theme={album?.theme ?? fallbackTheme} title={track?.title ?? ""} seed={id} />
                    </span>
                  );
                })}
              </div>
              <p className="mt-2 text-[8.5px] uppercase tracking-[0.1em] text-paper/45">
                Curated by {getPerson(winner.curatorId)?.name ?? "Ada Okafor"} · {formatCount(winner.total)} votes
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {/* Builder ------------------------------------------------- */}
      {composing ? (
        <section className="ticket animate-ticket border-2 border-espresso/30 bg-paper-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-espresso/45">
              <Disc3 className="h-3.5 w-3.5 text-rose" /> Mix builder · {clash.theme}
            </p>
            <span className="text-[8.5px] uppercase tracking-[0.12em] text-espresso/35">{picked.length}/4 records</span>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <label className="block">
              <span className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-espresso/40">Mix title</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={60}
                placeholder="Taxi Home, Windows Up"
                className="mt-1 h-10 w-full border border-espresso/25 bg-paper px-2.5 text-[12px] font-bold text-espresso outline-none placeholder:text-espresso/30 focus:border-espresso"
              />
            </label>
            <label className="block">
              <span className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-espresso/40">The argument</span>
              <input
                value={blurb}
                onChange={(event) => setBlurb(event.target.value)}
                maxLength={120}
                placeholder="Four tracks, no skips, no daylight."
                className="mt-1 h-10 w-full border border-espresso/25 bg-paper px-2.5 text-[12px] text-espresso outline-none placeholder:text-espresso/30 focus:border-espresso"
              />
            </label>
          </div>

          <div className="mt-3 max-h-[280px] overflow-y-auto border border-espresso/15 bg-paper p-1">
            {tracks.map((track) => {
              const on = picked.includes(track.id);
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => togglePick(track.id)}
                  aria-pressed={on}
                  className={cn(
                    "flex w-full items-center gap-2 border-b border-espresso/[0.07] px-2 py-1.5 text-left last:border-0",
                    on ? "bg-lime/25" : "hover:bg-cream/[0.04]",
                  )}
                >
                  <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center border", on ? "border-espresso bg-espresso text-paper" : "border-espresso/30")}>
                    {on ? <Check className="h-2.5 w-2.5" /> : null}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[10.5px] font-bold text-espresso">{track.title}</span>
                  <span className="shrink-0 text-[9px] text-espresso/40">{getArtist(track.artistId)?.name}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={!title.trim() || picked.length < 2}
              className="press inline-flex h-9 items-center gap-1.5 bg-espresso px-4 text-[11px] font-bold text-paper disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" /> Enter the clash · +40
            </button>
            <span className="text-[9.5px] text-espresso/40">Minimum two records. One entry per member, one vote per member.</span>
          </div>
        </section>
      ) : null}

      {/* Entries -------------------------------------------------- */}
      <section>
        <ClubSection
          index="07"
          eyebrow="The entries"
          title="Four records, one point of view"
          description="Listen to a mix, then cast the only vote you get in this clash."
          action={<span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-espresso/35">{entries.length} mixes</span>}
        />

        <div className="mt-4 space-y-3">
          {entries.map((entry, index) => (
            <ClashRow
              key={entry.id}
              entry={entry}
              index={index}
              maxVotes={maxVotes}
              mine={myVote === entry.id}
              onVote={() => voteClash(clash.id, entry.id)}
            />
          ))}
        </div>
      </section>

      {/* Hall of fame --------------------------------------------- */}
      <section>
        <ClubSection
          index="07"
          eyebrow="Hall of fame"
          title="Mixes that already won"
          description="Winning curators keep the badge and the theme they set."
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {clashWinners.map((win) => {
            const person = getPerson(win.curatorId);
            return (
              <article key={win.id} className="ticket relative border border-espresso/20 bg-paper-50 p-4">
                <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-gold/60 bg-gold/10 text-gold">
                  <Crown className="h-3.5 w-3.5" />
                </span>
                <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">{win.week} · {win.clash}</p>
                <p className="mt-1.5 pr-8 text-[15px] font-extrabold leading-tight text-espresso">{win.title}</p>
                <TicketDivider className="my-2.5" />
                <div className="flex items-center gap-2">
                  {person ? <PersonBadge name={person.name} tone={person.tone} size="h-6 w-6" /> : null}
                  <span className="text-[9.5px] font-bold text-espresso/60">{person?.name ?? "Ada Okafor"}</span>
                  <span className="ml-auto folio text-[10px] text-espresso/45">{formatCount(win.votes)} votes</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Rules ---------------------------------------------------- */}
      <section className="flex flex-col items-start justify-between gap-3 border border-espresso/15 bg-paper-50 p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          <div>
            <p className="text-[11px] font-bold text-espresso">The rules are short on purpose.</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-espresso/50">
              Four tracks, one theme, one vote each. Curators earn VibePoints for entering; winners earn the Taste Maker badge.
            </p>
          </div>
        </div>
        <Link href="/social/points" className="press inline-flex h-8 items-center gap-1.5 border border-espresso/25 px-2.5 text-[10px] font-bold text-espresso/60 hover:border-espresso/50">
          See the badges <ArrowUpRight className="h-3 w-3" />
        </Link>
      </section>
    </div>
  );
}

function ClashRow({
  entry,
  index,
  maxVotes,
  mine,
  onVote,
}: {
  entry: ClashEntry & { total: number };
  index: number;
  maxVotes: number;
  mine: boolean;
  onVote: () => void;
}) {
  const curator = getPerson(entry.curatorId);
  const price = Math.round((entry.total / maxVotes) * 100);

  return (
    <article className={cn("ticket border bg-paper-50", mine ? "border-espresso" : "border-espresso/20")}>
      <div className="grid gap-3 p-3 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-4">
        <div className="flex items-center gap-2">
          <span className="folio w-6 text-[13px] text-rose">{String(index + 1).padStart(2, "0")}</span>
          <div className="flex -space-x-2 sm:hidden">
            {entry.trackIds.slice(0, 3).map((id) => {
              const track = getTrack(id);
              const album = track ? getAlbum(track.albumId) : undefined;
              return (
                <span key={id} className="h-9 w-9 overflow-hidden rounded-full border-2 border-paper-50">
                  <CoverArt theme={album?.theme ?? fallbackTheme} title={track?.title ?? ""} seed={id} />
                </span>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-[14px] font-extrabold leading-tight text-espresso">{entry.title}</p>
            {entry.curatorId === "you" ? <Badge tone="lime">yours</Badge> : null}
            {index === 0 ? <Badge tone="gold">leading</Badge> : null}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[10.5px] text-espresso/55">{entry.blurb}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.1em] text-espresso/35">
            {curator ? <PersonBadge name={curator.name} tone={curator.tone} size="h-4 w-4" /> : null}
            {curator?.name ?? "Ada Okafor"} · {entry.trackIds.length} records
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {entry.trackIds.map((id) => {
              const track = getTrack(id);
              return track ? (
                <span key={id} className="border border-espresso/15 px-1.5 py-0.5 text-[8px] font-bold text-espresso/55">
                  {track.title}
                </span>
              ) : null;
            })}
          </div>
        </div>

        <div className="w-full sm:w-[180px] sm:shrink-0">
          <ScoreBar value={price} tone={mine ? "leaf" : "rose"} />
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-espresso/40">{formatCount(entry.total)} votes</span>
            <span className="folio text-[10px] text-espresso/55">{price}%</span>
          </div>
          <div className="mt-1.5 flex gap-1.5">
            <PlayCollectionButton tracks={tracksFrom(entry.trackIds)} label="Play mix" variant="outline" />
            <button
              type="button"
              onClick={onVote}
              aria-pressed={mine}
              className={cn(
                "press inline-flex h-7 items-center gap-1 border px-2 text-[9px] font-extrabold uppercase tracking-[0.08em]",
                mine ? "border-leaf bg-leaf text-paper" : "border-espresso/25 text-espresso hover:border-espresso/60",
              )}
            >
              {mine ? <Check className="h-2.5 w-2.5" /> : null}
              {mine ? "Voted" : "Vote"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
