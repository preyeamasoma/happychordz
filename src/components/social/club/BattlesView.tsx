"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  MessageCircle,
  Send,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import { useSocial } from "@/components/providers/SocialProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar, Badge, Stamp } from "@/components/ui/primitives";
import { formatCount } from "@/lib/data";
import {
  battles,
  getPerson,
  leaderboard,
  weeklyPoll,
  type Battle,
  type BattleSide,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, PersonBadge } from "./ClubUI";

export function BattlesView() {
  const { battleVote, voteBattle, battleComments, addBattleComment, pollVote, votePoll, xp } = useSocial();
  const { pushToast } = useToast();
  const featured = battles[0];
  const rest = battles.slice(1);
  const sideA = featured.sides[0];
  const sideB = featured.sides[1];
  const myVote = battleVote(featured.id);
  const total = sideA.votes + sideB.votes + (myVote ? 1 : 0);
  const aPercent = Math.round(((sideA.votes + (myVote === sideA.id ? 1 : 0)) / total) * 100);
  const bPercent = 100 - aPercent;

  const comments = [...featured.comments, ...battleComments.filter((comment) => comment.battleId === featured.id)];

  const [side, setSide] = useState(sideA.id);
  const [draft, setDraft] = useState("");

  const sendComment = () => {
    if (!draft.trim()) return;
    addBattleComment(featured.id, side, draft);
    pushToast({ title: "Argument filed", description: "The floor can see it now. +15 VibePoints.", accent: "violet" });
    setDraft("");
  };

  const ranking = leaderboard
    .map((entry) => (entry.self ? { ...entry, xp } : entry))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 6);

  const pollChoice = pollVote(weeklyPoll.id);
  const pollTotal = weeklyPoll.options.reduce((sum, option) => sum + option.votes + (pollChoice === option.id ? 1 : 0), 0);

  return (
    <div className="space-y-10">
      {/* Masthead ------------------------------------------------- */}
      <header>
        <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
          <span className="folio text-[11px] text-rose">05</span>
          <span className="h-px w-6 bg-espresso/25" />
          Battle of the Vibes · the floor decides
        </p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <h1 className="display text-[clamp(42px,7.4vw,88px)] leading-[0.86] text-espresso">
            Pick a side.
            <br />
            <span className="text-rose">Defend it.</span>
          </h1>
          <p className="lede max-w-[460px]">
            Friendly arguments, real votes, weekly rankings. The club does not do neutrality — but
            it does do receipts.
          </p>
        </div>
      </header>

      {/* Featured battle ------------------------------------------ */}
      <section className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 p-5 sm:p-7">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Stamp className="border-lime text-lime">
                <Swords className="h-3 w-3" /> Live debate
              </Stamp>
              <Badge tone="neutral">{featured.tag}</Badge>
            </div>
            <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-paper/50">
              closes in {featured.closesInHours}h · {formatCount(total)} votes
            </span>
          </div>

          <h2 className="display mt-3 text-[clamp(30px,5vw,54px)] leading-[0.94] text-paper">{featured.title}</h2>
          <p className="mt-2 max-w-[600px] text-[12px] leading-relaxed text-paper/60">{featured.prompt}</p>

          <div className="mt-5 grid items-stretch gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <SidePanel side={sideA} percent={aPercent} mine={myVote === sideA.id} onVote={() => voteBattle(featured.id, sideA.id)} />
            <div className="flex items-center justify-center">
              <span className="display text-[30px] text-paper/35">vs</span>
            </div>
            <SidePanel side={sideB} percent={bPercent} mine={myVote === sideB.id} onVote={() => voteBattle(featured.id, sideB.id)} />
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden bg-paper/15">
            <div className="flex h-full">
              <span className="h-full bg-rose transition-all duration-500" style={{ width: `${aPercent}%` }} />
              <span className="h-full bg-lime transition-all duration-500" style={{ width: `${bPercent}%` }} />
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.1em] text-paper/45">
            <span>{formatCount(sideA.votes + (myVote === sideA.id ? 1 : 0))} votes</span>
            <span>{myVote ? "Your vote is in" : "One vote, changeable"}</span>
            <span>{formatCount(sideB.votes + (myVote === sideB.id ? 1 : 0))} votes</span>
          </div>

          {/* Comments */}
          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
            <div>
              <p className="flex items-center gap-2 text-[8px] font-extrabold uppercase tracking-[0.16em] text-paper/50">
                <MessageCircle className="h-3 w-3" /> The floor is talking
              </p>
              <div className="mt-2 max-h-[240px] space-y-2 overflow-y-auto pr-1">
                {comments.map((comment) => {
                  const person = getPerson(comment.personId);
                  const onA = comment.side === sideA.id;
                  return (
                    <div key={comment.id} className="border border-paper/15 bg-paper/[0.04] p-2.5">
                      <div className="flex items-center gap-1.5">
                        {person ? <PersonBadge name={person.name} tone={person.tone} size="h-5 w-5" /> : <Avatar name="Ada" tone="#CB7087" className="h-5 w-5" />}
                        <span className="text-[9.5px] font-bold text-paper">{person?.name ?? "Ada Okafor"}</span>
                        <span className={cn("ml-auto border px-1.5 py-0.5 text-[7px] font-extrabold uppercase tracking-[0.1em]", onA ? "border-rose/50 text-rose" : "border-lime/50 text-lime")}>
                          {onA ? sideA.label : sideB.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-paper/70">{comment.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border border-paper/15 bg-paper/[0.04] p-3">
              <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-paper/50">Add your argument</p>
              <div className="mt-2 flex gap-1.5">
                {featured.sides.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSide(entry.id)}
                    className={cn(
                      "press flex-1 border px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em]",
                      side === entry.id ? "border-paper bg-paper text-espresso" : "border-paper/25 text-paper/60 hover:border-paper/60",
                    )}
                  >
                    {entry.label}
                  </button>
                ))}
              </div>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                rows={3}
                maxLength={180}
                aria-label="Make the case for a side"
                placeholder="Make the case. Keep it about the music."
                className="mt-2 w-full resize-none border border-paper/25 bg-espresso/40 px-2.5 py-2 text-[11px] leading-relaxed text-paper outline-none placeholder:text-paper/30 focus:border-paper/60"
              />
              <button type="button" onClick={sendComment} disabled={!draft.trim()} className="press mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 bg-lime px-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-espresso disabled:opacity-40">
                <Send className="h-3 w-3" /> File argument · +15
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Other battles -------------------------------------------- */}
      <section>
        <ClubSection
          index="05"
          eyebrow="The rest of the card"
          title="More arguments worth having"
          description="Votes stay open for the week. Rankings reset every Monday."
        />
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {rest.map((battle) => (
            <BattleCard key={battle.id} battle={battle} myVote={battleVote(battle.id)} onVote={voteBattle} />
          ))}
        </div>
      </section>

      {/* Poll + ranking ------------------------------------------- */}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <ClubSection index="05" eyebrow="Weekly poll" title="One question, four answers" />
          <div className="mt-3 border border-espresso/20 bg-paper-50 p-4">
            <p className="text-[15px] font-extrabold text-espresso">{weeklyPoll.question}</p>
            <div className="mt-3 space-y-2">
              {weeklyPoll.options.map((option) => {
                const votes = option.votes + (pollChoice === option.id ? 1 : 0);
                const percent = Math.round((votes / pollTotal) * 100);
                const mine = pollChoice === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => votePoll(weeklyPoll.id, option.id)}
                    className={cn(
                      "group relative block w-full overflow-hidden border px-3 py-2 text-left transition-colors",
                      mine ? "border-espresso" : "border-espresso/20 hover:border-espresso/50",
                    )}
                  >
                    <span className={cn("absolute inset-y-0 left-0 transition-all duration-500", mine ? "bg-lime" : "bg-rose/10")} style={{ width: `${percent}%` }} />
                    <span className="relative flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-espresso">
                        {mine ? <Check className="h-3 w-3" /> : null}
                        {option.label}
                      </span>
                      <span className="text-[9.5px] font-bold tabular-nums text-espresso/55">{percent}%</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[8.5px] uppercase tracking-[0.1em] text-espresso/35">
              {formatCount(pollTotal)} votes · one per member
            </p>
          </div>
        </div>

        <div>
          <ClubSection index="05" eyebrow="The rankings" title="This week's floor" />
          <div className="mt-3 border border-espresso/20 bg-paper-50">
            {ranking.map((entry, index) => (
              <div key={entry.id} className="flex items-center gap-2.5 border-b border-espresso/10 px-3 py-2.5 last:border-0">
                <span className="folio w-5 text-[11px] text-rose">{String(index + 1).padStart(2, "0")}</span>
                <Avatar name={entry.name} tone={entry.tone} className="h-7 w-7 text-[9px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-espresso">
                    {entry.name} {entry.self ? <span className="text-rose">· you</span> : null}
                  </p>
                  <p className="text-[8px] uppercase tracking-[0.1em] text-espresso/35">Level {entry.level}</p>
                </div>
                <span className="folio text-[11px] text-espresso/60">{formatCount(entry.xp)}</span>
                {index === 0 ? <Trophy className="h-3.5 w-3.5 text-gold" /> : null}
              </div>
            ))}
          </div>
          <Link href="/social/points" className="mt-2 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-espresso/45 hover:text-rose">
            Full leaderboard <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      {/* Hall of fame --------------------------------------------- */}
      <section className="border border-espresso/15 bg-paper-50 p-4">
        <p className="flex items-center gap-2 text-[8px] font-extrabold uppercase tracking-[0.18em] text-espresso/40">
          <Trophy className="h-3.5 w-3.5 text-gold" /> Recent winners
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            { title: "Best closing track", winner: "Mina Adeyemi", detail: "Lagos Afterglow · 1,204 votes" },
            { title: "Album of the month", winner: "Nia Bloom", detail: "Honeywired · 1,088 votes" },
            { title: "Scene of the week", winner: "Nairobi underground", detail: "OVUR · 942 votes" },
          ].map((item) => (
            <div key={item.title} className="border-l-2 border-rose/50 pl-2.5">
              <p className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-espresso/40">{item.title}</p>
              <p className="mt-0.5 text-[11.5px] font-bold text-espresso">{item.winner}</p>
              <p className="text-[9px] text-espresso/45">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function SidePanel({
  side,
  percent,
  mine,
  onVote,
}: {
  side: BattleSide;
  percent: number;
  mine: boolean;
  onVote: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onVote}
      aria-pressed={mine}
      className={cn(
        "press group relative flex flex-col justify-between overflow-hidden border p-3 text-left transition-colors",
        mine ? "border-paper bg-paper/[0.08]" : "border-paper/20 hover:border-paper/50",
      )}
      style={{ boxShadow: `inset 0 -4px 0 0 ${side.accent}` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[18px] font-extrabold leading-tight text-paper">{side.label}</p>
          <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.1em] text-paper/50">{side.sub}</p>
        </div>
        <span className="folio text-[16px] text-paper/80">{percent}%</span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[8.5px] font-extrabold uppercase tracking-[0.12em] text-paper/45">
          {formatCount(side.votes + (mine ? 1 : 0))} votes
        </span>
        <span
          className={cn(
            "border px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.1em]",
            mine ? "animate-stamp-in border-lime bg-lime text-espresso" : "border-paper/30 text-paper/70 group-hover:border-paper/60",
          )}
        >
          {mine ? "Your pick" : "Vote"}
        </span>
      </div>
    </button>
  );
}

function BattleCard({
  battle,
  myVote,
  onVote,
}: {
  battle: Battle;
  myVote?: string;
  onVote: (battleId: string, sideId: string) => void;
}) {
  const total = battle.sides.reduce((sum, side) => sum + side.votes + (myVote === side.id ? 1 : 0), 0);
  return (
    <article className="ticket border border-espresso/20 bg-paper-50 p-4">
      <div className="flex items-center justify-between gap-2">
        <Badge tone="neutral">{battle.tag}</Badge>
        <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-espresso/35">closes in {battle.closesInHours}h</span>
      </div>
      <h3 className="mt-2 text-[16px] font-extrabold leading-tight text-espresso">{battle.title}</h3>
      <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-espresso/50">{battle.prompt}</p>
      <div className="mt-3 space-y-1.5">
        {battle.sides.map((side) => {
          const votes = side.votes + (myVote === side.id ? 1 : 0);
          const percent = Math.round((votes / total) * 100);
          const mine = myVote === side.id;
          return (
            <button
              key={side.id}
              type="button"
              onClick={() => onVote(battle.id, side.id)}
              aria-pressed={mine}
              className={cn(
                "relative block w-full overflow-hidden border px-2.5 py-1.5 text-left",
                mine ? "border-espresso" : "border-espresso/20 hover:border-espresso/50",
              )}
            >
              <span className={cn("absolute inset-y-0 left-0 transition-all duration-500", mine ? "bg-lime" : "bg-rose/10")} style={{ width: `${percent}%` }} />
              <span className="relative flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-espresso">{side.label}</span>
                <span className="text-[8.5px] font-bold text-espresso/50">{percent}%</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[8px] uppercase tracking-[0.1em] text-espresso/35">
        <Users className="h-2.5 w-2.5" /> {formatCount(total)} votes · {battle.comments.length + (myVote ? 1 : 0)} comments
      </p>
    </article>
  );
}
