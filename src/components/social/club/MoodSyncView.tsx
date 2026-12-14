"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowUpRight,
  Check,
  CloudMoon,
  Headphones,
  MessageCircle,
  Plus,
  Radio,
  Sparkles,
  Users,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { TrackList } from "@/components/cards/TrackRow";
import { useSocial } from "@/components/providers/SocialProvider";
import { Avatar, Badge, Chip, Stamp } from "@/components/ui/primitives";
import {
  formatCount,
  getAlbum,
  getArtist,
  getTrack,
  moodTracks,
  moods,
  playlists,
  rooms,
} from "@/lib/data";
import {
  discussions,
  getPerson,
  people,
  scoreMatch,
  fallbackTheme,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, ClubStat, PersonBadge } from "./ClubUI";

export function MoodSyncView() {
  const { mood, setMood, isFollowingPerson, togglePersonFollow } = useSocial();
  const selected = moods.find((item) => item.id === mood) ?? moods[0];
  const mix = useMemo(() => moodTracks(selected.id), [selected.id]);
  const genreSet = useMemo(() => new Set(mix.map((track) => track.genre)), [mix]);

  const matchedPeople = useMemo(
    () =>
      people
        .filter(
          (person) =>
            person.mood === selected.id ||
            person.genres.some((genre) => genreSet.has(genre)) ||
            person.trackIds.some((id) => getTrack(id)?.moods.includes(selected.id)),
        )
        .map((person) => ({ person, match: scoreMatch(person) }))
        .sort((a, b) => b.match.score - a.match.score)
        .slice(0, 4),
    [selected.id, genreSet],
  );

  const matchedPlaylists = useMemo(
    () =>
      playlists
        .filter(
          (playlist) =>
            playlist.mood === selected.id ||
            playlist.trackIds.some((id) => getTrack(id)?.moods.includes(selected.id)),
        )
        .slice(0, 3),
    [selected.id],
  );

  const matchedRooms = useMemo(
    () =>
      rooms
        .filter((room) => getTrack(room.nowPlayingId)?.moods.includes(selected.id))
        .slice(0, 2),
    [selected.id],
  );

  const matchedDiscussions = discussions.filter((discussion) => discussion.mood === selected.id);

  return (
    <div className="space-y-9">
      {/* Masthead ------------------------------------------------- */}
      <header>
        <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
          <span className="folio text-[11px] text-rose">06</span>
          <span className="h-px w-6 bg-espresso/25" />
          MoodSync · start with a feeling
        </p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <h1 className="display text-[clamp(42px,7.4vw,88px)] leading-[0.86] text-espresso">
            How does it
            <br />
            <span className="text-rose">feel tonight?</span>
          </h1>
          <p className="lede max-w-[460px]">
            Pick a mood and the club reorganises itself around it: people, playlists, live rooms
            and the conversations already happening.
          </p>
        </div>
      </header>

      {/* Mood grid ------------------------------------------------ */}
      <section>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {moods.map((item) => {
            const active = item.id === mood;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMood(item.id)}
                aria-pressed={active}
                className={cn(
                  "press group relative overflow-hidden border p-3 text-left transition-all",
                  active ? "border-espresso shadow-stamp" : "border-espresso/20 hover:border-espresso/50",
                )}
                style={{
                  background: active
                    ? `linear-gradient(150deg, ${item.theme.a}40 0%, ${item.theme.base} 78%)`
                    : `linear-gradient(150deg, ${item.theme.base} 0%, #1b1418 100%)`,
                }}
              >
                <span className="on-dark block">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[12.5px] font-extrabold leading-tight text-paper">{item.name}</span>
                    <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border", active ? "border-lime bg-lime text-espresso" : "border-paper/30")}>
                      {active ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[9.5px] leading-snug text-paper/60">{item.blurb}</span>
                  <span className="mt-2 flex items-center gap-1 text-[7.5px] font-extrabold uppercase tracking-[0.14em] text-paper/45">
                    <span className="h-1 w-1 rounded-full" style={{ background: item.accent }} />
                    {item.energy} energy
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected mood summary ------------------------------------ */}
      <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="on-dark relative overflow-hidden border-2 border-espresso/25 p-5" style={{ background: `linear-gradient(150deg, ${selected.theme.base} 0%, #191112 82%)` }}>
          <div className="grain pointer-events-none absolute inset-0 opacity-[0.1] mix-blend-soft-light" />
          <div className="relative">
            <Stamp className="border-lime text-lime">
              <CloudMoon className="h-3 w-3" /> Now syncing
            </Stamp>
            <h2 className="display mt-3 text-[clamp(30px,5vw,52px)] leading-[0.94] text-paper">{selected.name}</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-paper/65">{selected.blurb}</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[7px] font-extrabold uppercase tracking-[0.14em] text-paper/45">Records</p>
                <p className="folio mt-0.5 text-[19px] leading-none text-paper">{mix.length}</p>
              </div>
              <div>
                <p className="text-[7px] font-extrabold uppercase tracking-[0.14em] text-paper/45">Members</p>
                <p className="folio mt-0.5 text-[19px] leading-none text-paper">{matchedPeople.length}</p>
              </div>
              <div>
                <p className="text-[7px] font-extrabold uppercase tracking-[0.14em] text-paper/45">Rooms</p>
                <p className="folio mt-0.5 text-[19px] leading-none text-paper">{matchedRooms.length}</p>
              </div>
            </div>
            <Link href="/social/moments" className="press mt-4 inline-flex h-9 items-center gap-1.5 border border-paper/30 px-3 text-[11px] font-bold text-paper hover:bg-paper/10">
              Post this mood <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div>
          <ClubSection index="06" eyebrow="The mix" title="Records for this feeling" action={<Badge tone="neutral">{mix.length} tracks</Badge>} />
          <div className="mt-3 border border-espresso/15 bg-paper-50 p-1.5">
            {mix.length ? (
              <TrackList list={mix.slice(0, 8)} header={false} showAlbum={false} />
            ) : (
              <p className="px-3 py-6 text-center text-[11px] text-espresso/45">No records tagged for this mood yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* People --------------------------------------------------- */}
      <section>
        <ClubSection
          index="06"
          eyebrow="People on this frequency"
          title="Who else feels it"
          description="Mood match first, then actual library overlap. Follow the ones worth following."
          action={<Link href="/social/vibematch" className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-espresso/50 hover:text-rose">Full VibeMatch <ArrowUpRight className="h-3.5 w-3.5" /></Link>}
        />
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {matchedPeople.map(({ person, match }) => {
            const following = isFollowingPerson(person.id);
            return (
              <article key={person.id} className="ticket border border-espresso/20 bg-paper-50 p-3">
                <div className="flex items-center gap-2.5">
                  <PersonBadge name={person.name} tone={person.tone} online={person.online} size="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/social/people/${person.id}`} className="block truncate text-[12px] font-extrabold text-espresso hover:text-rose">
                      {person.name}
                    </Link>
                    <p className="truncate text-[8.5px] text-espresso/45">{person.status}</p>
                  </div>
                  <span className="folio text-[12px] text-rose">{match.score}%</span>
                </div>
                <p className="mt-2 line-clamp-2 text-[9.5px] leading-relaxed text-espresso/50">{person.bio}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {person.genres.slice(0, 2).map((genre) => (
                    <span key={genre} className="border border-espresso/15 px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.06em] text-espresso/50">
                      {genre}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => togglePersonFollow(person.id)}
                  className={cn(
                    "press mt-2.5 inline-flex h-7 w-full items-center justify-center gap-1 border text-[9px] font-extrabold uppercase tracking-[0.08em]",
                    following ? "border-espresso bg-espresso text-paper" : "border-espresso/25 text-espresso hover:border-espresso/60",
                  )}
                >
                  {following ? <Check className="h-2.5 w-2.5" /> : <Plus className="h-2.5 w-2.5" />}
                  {following ? "Following" : "Follow"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Playlists + rooms ---------------------------------------- */}
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <ClubSection index="06" eyebrow="Built for this" title="Playlists on the same wavelength" />
          <div className="mt-3 space-y-2">
            {matchedPlaylists.map((playlist) => {
              const cover = getAlbum(getTrack(playlist.trackIds[0])?.albumId ?? "");
              return (
                <Link key={playlist.id} href={`/playlists/${playlist.id}`} className="group flex items-center gap-3 border border-espresso/15 bg-paper-50 p-2.5 transition-colors hover:border-espresso/40">
                  <div className="h-12 w-12 shrink-0 overflow-hidden border border-espresso/20">
                    <CoverArt theme={cover?.theme ?? fallbackTheme} title={playlist.title} seed={playlist.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-extrabold text-espresso group-hover:text-rose">{playlist.title}</p>
                    <p className="truncate text-[9px] text-espresso/45">{playlist.subtitle}</p>
                  </div>
                  <span className="shrink-0 text-[8.5px] font-bold uppercase tracking-[0.1em] text-espresso/35">{playlist.trackIds.length} tracks</span>
                </Link>
              );
            })}
            {!matchedPlaylists.length ? (
              <p className="border border-dashed border-espresso/25 px-3 py-5 text-[11px] text-espresso/45">No playlist tagged for this mood yet.</p>
            ) : null}
          </div>
        </div>

        <div>
          <ClubSection index="06" eyebrow="Live right now" title="Rooms tuned to this" />
          <div className="mt-3 space-y-2">
            {matchedRooms.map((room) => {
              const track = getTrack(room.nowPlayingId);
              return (
                <Link key={room.id} href={`/social/${room.id}`} className="group flex items-center gap-3 border border-espresso/20 bg-espresso p-3 text-paper transition-colors hover:border-rose/60">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-paper/20 bg-paper/[0.06] text-lime">
                    <Radio className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-bold group-hover:text-lime">{room.name}</span>
                    <span className="block truncate text-[9px] text-paper/50">{track?.title} · {formatCount(room.listeners)} listening</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-paper/40 group-hover:text-lime" />
                </Link>
              );
            })}
            {!matchedRooms.length ? (
              <Link href="/social/rooms" className="flex items-center justify-between border border-espresso/20 bg-paper-50 p-3 text-[11px] font-bold text-espresso/60 hover:border-espresso/40">
                Browse all booths <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* Discussions ---------------------------------------------- */}
      <section>
        <ClubSection
          index="06"
          eyebrow="The conversation"
          title="Discussions already in this mood"
          description="Jump in, or start a room around it."
        />
        <div className="mt-3 divide-y divide-espresso/12 border border-espresso/15 bg-paper-50">
          {matchedDiscussions.length ? (
            matchedDiscussions.map((discussion) => (
              <Link key={discussion.id} href={discussion.roomId ? `/social/${discussion.roomId}` : "/social/messages"} className="group flex items-center gap-3 px-3 py-3 hover:bg-cream/[0.03]">
                <MessageCircle className="h-4 w-4 shrink-0 text-rose" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-bold text-espresso group-hover:text-rose">{discussion.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[9px] text-espresso/45">
                    {discussion.personIds.slice(0, 3).map((id) => {
                      const person = getPerson(id);
                      return person ? (
                        <PersonBadge key={id} name={person.name} tone={person.tone} size="h-4 w-4" />
                      ) : null;
                    })}
                    {discussion.personIds.length} members · {discussion.replies} replies
                  </p>
                </div>
                <span className="flex shrink-0 items-center gap-1 text-[8.5px] font-extrabold uppercase tracking-[0.1em] text-espresso/35">
                  <Users className="h-3 w-3" /> Join
                </span>
              </Link>
            ))
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-[12px] font-bold text-espresso">Nobody has opened this one yet.</p>
              <p className="mt-1 text-[10.5px] text-espresso/45">Start the conversation in the group chats.</p>
              <Link href="/social/messages" className="press mt-3 inline-flex h-8 items-center gap-1.5 border border-espresso/30 px-3 text-[10px] font-bold text-espresso">
                Open messages <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <ClubStat label="Mood" value={selected.name} />
        <ClubStat label="Records" value={String(mix.length)} note="tagged for this feeling" />
        <ClubStat label="Members" value={String(matchedPeople.length)} note="on this frequency" />
        <ClubStat label="Energy" value={selected.energy.toUpperCase()} note="low / mid / high" />
      </section>
    </div>
  );
}
