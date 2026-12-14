"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Heart, MapPin, MessageSquare, Plus, Sparkles } from "lucide-react";
import { TrackList } from "@/components/cards/TrackRow";
import { useSocial } from "@/components/providers/SocialProvider";
import { Chip } from "@/components/ui/primitives";
import { getArtist, getTrack, moods } from "@/lib/data";
import {
  people,
  rankedMatches,
  selfTaste,
  sharedArtistIds,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, CompatibilityDial, PersonBadge, Ticket } from "./ClubUI";

export function VibeMatchView() {
  const { isFollowingPerson, togglePersonFollow, follows, setMood, mood } = useSocial();
  const [genre, setGenre] = useState("all");
  const [open, setOpen] = useState<string | null>(null);

  const ranked = useMemo(() => rankedMatches(), []);
  const genres = useMemo(
    () => Array.from(new Set(people.flatMap((person) => person.genres))).sort(),
    [],
  );
  const filtered = ranked.filter(({ person }) => genre === "all" || person.genres.includes(genre));
  const top = ranked[0];
  const currentMood = moods.find((item) => item.id === mood);

  return (
    <div className="space-y-10">
      {/* Hero ------------------------------------------------------ */}
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
            <span className="folio text-[11px] text-rose">02</span>
            <span className="h-px w-6 bg-espresso/25" />
            VibeMatch · Compatibility, not chemistry
          </p>
          <h1 className="display mt-3 text-[clamp(42px,7vw,84px)] leading-[0.86] text-espresso">
            Your
            <br />
            <span className="text-rose">VibeMatch.</span>
          </h1>
          <p className="lede mt-4 max-w-[520px]">
            We compare what you actually play — liked records, followed artists, the moods you keep
            returning to — with the rest of the club. No astrology, no filler. Just the overlap.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Ticket tone="lime" className="flex items-center gap-2 px-3 py-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.12em]">
                {follows.length} members followed
              </span>
            </Ticket>
            <span className="text-[10px] text-espresso/45">Scores update as your library grows.</span>
          </div>
        </div>

        {/* Top match card */}
        <div className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 p-5">
          <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
          <div className="relative">
            <p className="flex items-center justify-between text-[8px] font-extrabold uppercase tracking-[0.2em] text-paper/50">
              <span>Closest match tonight</span>
              <Heart className="h-3.5 w-3.5 text-rose" />
            </p>
            <div className="mt-4 flex items-center gap-4">
              <CompatibilityDial score={top.match.score} size={104} label="Match" tone="light" />
              <div className="min-w-0">
                <p className="text-[20px] font-extrabold leading-tight text-paper">{top.person.name}</p>
                <p className="text-[10px] text-paper/50">@{top.person.handle} · {top.person.city}</p>
                <p className="mt-2 text-[11px] leading-relaxed text-paper/65">
                  {top.match.sharedGenres.length
                    ? `You both live in ${top.match.sharedGenres.slice(0, 2).join(" and ")}.`
                    : "Different lanes, same frequency."}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {top.match.sharedGenres.map((item) => (
                <span key={item} className="border border-paper/20 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-paper/70">
                  {item}
                </span>
              ))}
              {top.match.sharedArtists.slice(0, 2).map((artist) => (
                <span key={artist.id} className="border border-lime/40 bg-lime/10 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-lime">
                  {artist.name}
                </span>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={`/social/people/${top.person.id}`} className="press inline-flex h-9 items-center gap-1.5 border border-paper/30 bg-paper px-3 text-[11px] font-bold text-espresso hover:bg-lime">
                Explore their taste <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/social/messages" className="press inline-flex h-9 items-center gap-1.5 border border-paper/30 px-3 text-[11px] font-bold text-paper/80 hover:border-paper/60">
                <MessageSquare className="h-3.5 w-3.5" /> Message
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Your taste ------------------------------------------------ */}
      <section className="grid gap-3 md:grid-cols-3">
        <div className="ticket border border-espresso/20 bg-paper-50 p-4">
          <p className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-espresso/40">You are listening to</p>
          <p className="mt-1 text-[17px] font-extrabold text-espresso">{currentMood?.name ?? "Main character"}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {moods.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMood(item.id)}
                className={cn(
                  "press border px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em]",
                  item.id === mood
                    ? "border-espresso bg-espresso text-paper"
                    : "border-espresso/20 text-espresso/55 hover:border-espresso/50",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
        <div className="ticket border border-espresso/20 bg-paper-50 p-4">
          <p className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-espresso/40">Your core genres</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {selfTaste.genres.map((item) => (
              <span key={item} className="border border-rose/30 bg-rose/10 px-2 py-1 text-[9px] font-bold text-rose">
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="ticket border border-espresso/20 bg-paper-50 p-4">
          <p className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-espresso/40">Artists you follow</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {selfTaste.artistIds.map((id) => {
              const artist = getArtist(id);
              return artist ? (
                <Link key={id} href={`/artists/${id}`} className="border border-espresso/20 px-2 py-1 text-[9px] font-bold text-espresso/65 hover:border-espresso/50 hover:text-espresso">
                  {artist.name}
                </Link>
              ) : null;
            })}
          </div>
        </div>
      </section>

      {/* Discovery board ------------------------------------------ */}
      <section>
        <ClubSection
          index="02"
          eyebrow="The board"
          title="People worth meeting"
          description="Every score is computed from real catalogue overlap, not a quiz."
          action={
            <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-espresso/35">
              {filtered.length} of {people.length} members
            </span>
          }
        />

        <div className="mt-4 flex flex-wrap gap-1.5">
          <Chip active={genre === "all"} onClick={() => setGenre("all")}>
            Every lane
          </Chip>
          {genres.map((item) => (
            <Chip key={item} active={genre === item} onClick={() => setGenre(item)}>
              {item}
            </Chip>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          {filtered.map(({ person, match }, index) => {
            const expanded = open === person.id;
            const following = isFollowingPerson(person.id);
            const sharedArtists = sharedArtistIds(person)
              .map((id) => getArtist(id))
              .filter(Boolean);
            return (
              <article key={person.id} className="ticket border border-espresso/20 bg-paper-50">
                <div className="grid gap-4 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                  <div className="flex items-center gap-3">
                    <span className="folio hidden w-7 text-[12px] text-rose sm:block">{String(index + 1).padStart(2, "0")}</span>
                    <PersonBadge name={person.name} tone={person.tone} online={person.online} size="h-12 w-12" />
                    <CompatibilityDial score={match.score} size={64} label="" className="sm:hidden" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/social/people/${person.id}`} className="text-[16px] font-extrabold leading-tight text-espresso hover:text-rose">
                        {person.name}
                      </Link>
                      <span className="text-[10px] text-espresso/40">@{person.handle}</span>
                      <span className="flex items-center gap-1 text-[9px] uppercase tracking-[0.08em] text-espresso/35">
                        <MapPin className="h-2.5 w-2.5" /> {person.city}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-espresso/50">{person.bio}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {match.sharedGenres.map((item) => (
                        <span key={item} className="border border-rose/25 bg-rose/[0.06] px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-rose">
                          {item}
                        </span>
                      ))}
                      {sharedArtists.slice(0, 3).map((artist) => (
                        <span key={artist!.id} className="border border-espresso/15 px-1.5 py-0.5 text-[8.5px] font-bold text-espresso/55">
                          {artist!.name}
                        </span>
                      ))}
                      {match.moodMatch ? (
                        <span className="border border-leaf/30 bg-leaf/10 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-leaf">
                          same mood
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <CompatibilityDial score={match.score} size={74} label="match" className="hidden sm:inline-flex" />
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => togglePersonFollow(person.id)}
                        className={cn(
                          "press inline-flex h-8 items-center gap-1 border px-2.5 text-[10px] font-bold",
                          following
                            ? "border-espresso bg-espresso text-paper"
                            : "border-espresso/25 text-espresso hover:border-espresso/60",
                        )}
                      >
                        {following ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        {following ? "Following" : "Follow"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpen(expanded ? null : person.id)}
                        aria-expanded={expanded}
                        className="press inline-flex h-8 items-center gap-1 border border-espresso/25 px-2.5 text-[10px] font-bold text-espresso hover:border-espresso/60"
                      >
                        {expanded ? "Hide taste" : "Explore taste"}
                      </button>
                    </div>
                  </div>
                </div>

                {expanded ? (
                  <div className="grid gap-4 border-t border-dashed border-espresso/20 p-4 lg:grid-cols-[1.4fr_0.6fr]">
                    <div className="min-w-0">
                      <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">
                        Shared records · {match.sharedTracks.length}
                      </p>
                      {match.sharedTracks.length ? (
                        <div className="mt-2 border border-espresso/10 bg-paper p-1">
                          <TrackList list={match.sharedTracks} header={false} showAlbum={false} />
                        </div>
                      ) : (
                        <p className="mt-2 border border-dashed border-espresso/25 px-3 py-4 text-[11px] text-espresso/45">
                          No direct overlap yet. That is what the follow button is for.
                        </p>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">
                        Their top records
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {person.trackIds.map((id) => {
                          const track = getTrack(id);
                          return track ? (
                            <li key={id} className="flex items-center justify-between gap-2 border-b border-espresso/10 pb-1.5 text-[10.5px] text-espresso/60">
                              <span className="truncate font-bold text-espresso/75">{track.title}</span>
                              <span className="shrink-0 text-[9px] text-espresso/35">{getArtist(track.artistId)?.name}</span>
                            </li>
                          ) : null;
                        })}
                      </ul>
                      <Link href={`/social/people/${person.id}`} className="mt-3 inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-rose hover:text-espresso">
                        Full profile <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      {/* Score note ----------------------------------------------- */}
      <section className="border border-espresso/15 bg-paper-50 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Shared artists", detail: "An artist in both libraries carries the most weight." },
            { label: "Shared records", detail: "Direct track overlap is the strongest signal." },
            { label: "Genres & mood", detail: "Same lanes and same mood finish the score." },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-rose">{item.label}</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-espresso/55">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
