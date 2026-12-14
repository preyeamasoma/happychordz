"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Headphones,
  MapPin,
  MessageSquare,
  Plus,
  Sparkles,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { TrackList } from "@/components/cards/TrackRow";
import { useSocial } from "@/components/providers/SocialProvider";
import { Badge, Stamp } from "@/components/ui/primitives";
import { getAlbum, getArtist, getTrack, moods } from "@/lib/data";
import {
  getPerson,
  hoursLabel,
  moments,
  scoreMatch,
  sharedArtistIds,
  fallbackTheme,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, CompatibilityDial, PersonBadge, TicketDivider } from "./ClubUI";

const DM_THREADS: Record<string, string> = {
  mina: "dm-mina",
  kofi: "dm-kofi",
  thandi: "dm-thandi",
};

export function PersonView({ personId }: { personId: string }) {
  const person = getPerson(personId);
  const { isFollowingPerson, togglePersonFollow, isSaved, saveDiscovery } = useSocial();
  const [revealed, setRevealed] = useState(false);

  if (!person) return null;

  const match = scoreMatch(person);
  const sharedArtists = sharedArtistIds(person)
    .map((id) => getArtist(id))
    .filter((artist): artist is NonNullable<typeof artist> => Boolean(artist));
  const following = isFollowingPerson(person.id);
  const theirMoments = moments.filter((moment) => moment.personId === person.id);
  const mood = moods.find((item) => item.id === person.mood);
  const thread = DM_THREADS[person.id];

  return (
    <div className="space-y-8">
      <Link href="/social/vibematch" className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-espresso/45 hover:text-rose">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to the board
      </Link>

      {/* Hero ------------------------------------------------------ */}
      <section className="club-night on-dark relative overflow-hidden border-2 border-espresso/25 p-5 sm:p-8">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-[300px] w-[300px] rounded-full bg-rose/20 blur-[100px]" aria-hidden="true" />
        <div className="relative grid gap-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
          <div className="flex items-center gap-4">
            <PersonBadge name={person.name} tone={person.tone} online={person.online} size="h-20 w-20" />
            <div className="lg:hidden">
              <CompatibilityDial score={match.score} size={82} label="match" tone="light" />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Stamp className="border-lime text-lime">{person.online ? "In the club" : "Away"}</Stamp>
              <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-paper/50">
                Level {person.level} · member since {person.joined}
              </span>
            </div>
            <h1 className="display mt-2 text-[clamp(38px,6vw,66px)] leading-[0.9] text-paper">
              {person.name}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-[10.5px] text-paper/55">
              <span>@{person.handle}</span>
              <span className="h-1 w-1 rounded-full bg-paper/30" />
              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {person.city}</span>
              <span className="h-1 w-1 rounded-full bg-paper/30" />
              <span className="inline-flex items-center gap-1 text-lime"><Headphones className="h-3 w-3" /> {person.status}</span>
            </p>
            <p className="mt-3 max-w-[560px] text-[12.5px] leading-relaxed text-paper/65">{person.bio}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {person.genres.map((item) => (
                <span key={item} className="border border-paper/20 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-paper/70">
                  {item}
                </span>
              ))}
              <span className="border border-lime/40 bg-lime/10 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-lime">
                {mood?.name}
              </span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => togglePersonFollow(person.id)}
                className={cn(
                  "press inline-flex h-9 items-center gap-1.5 border px-3 text-[11px] font-bold",
                  following
                    ? "border-paper/30 bg-paper text-espresso"
                    : "border-paper/40 text-paper hover:bg-paper/10",
                )}
              >
                {following ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {following ? "Following" : "Follow"}
              </button>
              <Link
                href={thread ? `/social/messages?thread=${thread}` : "/social/messages"}
                className="press inline-flex h-9 items-center gap-1.5 border border-paper/30 px-3 text-[11px] font-bold text-paper/80 hover:border-paper/60 hover:text-paper"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Message
              </Link>
              <Link
                href="/social/moments"
                className="press inline-flex h-9 items-center gap-1.5 border border-paper/30 px-3 text-[11px] font-bold text-paper/80 hover:border-paper/60 hover:text-paper"
              >
                <Sparkles className="h-3.5 w-3.5" /> Moments
              </Link>
            </div>
          </div>

          <div className="hidden lg:block">
            <CompatibilityDial score={match.score} size={112} label="VibeMatch" tone="light" />
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-2 border-t border-paper/15 pt-4 sm:grid-cols-4">
          {[
            { label: "Shared artists", value: String(match.sharedArtists.length).padStart(2, "0") },
            { label: "Shared records", value: String(match.sharedTracks.length).padStart(2, "0") },
            { label: "Shared genres", value: String(match.sharedGenres.length).padStart(2, "0") },
            { label: "VibePoints", value: person.xp.toLocaleString() },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-[7.5px] font-extrabold uppercase tracking-[0.16em] text-paper/45">{stat.label}</p>
              <p className="folio mt-1 text-[23px] leading-none text-paper">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shared ground -------------------------------------------- */}
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <ClubSection index="02" eyebrow="Shared ground" title="Why you match" />
          <div className="mt-3 border border-espresso/15 bg-paper-50 p-4">
            <p className="text-[12px] leading-relaxed text-espresso/60">
              {match.sharedArtists.length
                ? `You both keep ${match.sharedArtists.map((artist) => artist.name).join(", ")} in rotation.`
                : "No artist overlap yet — but the genres line up."}{" "}
              {match.sharedTracks.length
                ? `${match.sharedTracks.length} record${match.sharedTracks.length > 1 ? "s" : ""} sit in both libraries.`
                : "No direct record overlap yet."}{" "}
              {match.moodMatch
                ? `You are both on ${mood?.name?.toLowerCase()} energy right now.`
                : `They are on ${mood?.name?.toLowerCase()} energy; you are elsewhere.`}
            </p>
            <TicketDivider className="my-3" />
            <div className="flex flex-wrap gap-1.5">
              {sharedArtists.map((artist) => (
                <Link key={artist.id} href={`/artists/${artist.id}`} className="border border-rose/30 bg-rose/[0.07] px-2 py-1 text-[9px] font-bold text-rose hover:border-rose/60">
                  {artist.name}
                </Link>
              ))}
              {!sharedArtists.length ? <span className="text-[10px] text-espresso/40">Different shelves, same shop.</span> : null}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">
              Records you both keep · {match.sharedTracks.length}
            </p>
            {match.sharedTracks.length ? (
              <div className="mt-2 border border-espresso/15 bg-paper-50 p-1">
                <TrackList list={match.sharedTracks} header={false} showAlbum={false} />
              </div>
            ) : (
              <div className="mt-2 border border-dashed border-espresso/25 px-3 py-5 text-[11px] text-espresso/45">
                No shared records yet. Their taste is below — go take something.
              </div>
            )}
          </div>
        </div>

        {/* Their shelf */}
        <div>
          <ClubSection index="03" eyebrow="Their shelf" title="What they play" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            {person.trackIds.map((id) => {
              const track = getTrack(id);
              if (!track) return null;
              const album = getAlbum(track.albumId);
              const artist = getArtist(track.artistId);
              return (
                <div key={id} className="border border-espresso/15 bg-paper-50 p-2">
                  <div className="relative aspect-square overflow-hidden border border-espresso/20">
                    <CoverArt theme={album?.theme ?? fallbackTheme} title={track.title} seed={track.id} />
                  </div>
                  <p className="mt-1.5 truncate text-[10.5px] font-bold text-espresso">{track.title}</p>
                  <p className="truncate text-[8.5px] text-espresso/45">{artist?.name}</p>
                  <button
                    type="button"
                    onClick={() => saveDiscovery(track.id, person.id)}
                    className="mt-1.5 inline-flex items-center gap-1 text-[8px] font-extrabold uppercase tracking-[0.1em] text-rose hover:text-espresso"
                  >
                    {isSaved(track.id) ? "Saved" : "Save discovery"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Their moments -------------------------------------------- */}
      {theirMoments.length ? (
        <section>
          <ClubSection
            index="03"
            eyebrow="Music Moments"
            title={`${person.name.split(" ")[0]}'s moments`}
            action={<Link href="/social/moments" className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-espresso/50 hover:text-rose">All moments <ArrowUpRight className="h-3.5 w-3.5" /></Link>}
          />
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {theirMoments.map((moment) => {
              const track = getTrack(moment.trackId);
              const album = track ? getAlbum(track.albumId) : undefined;
              return (
                <article key={moment.id} className="ticket border border-espresso/20 bg-paper-50 p-3">
                  <div className="flex items-center gap-2">
                    <PersonBadge name={person.name} tone={person.tone} size="h-7 w-7" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-espresso">{person.name}</p>
                      <p className="text-[8px] uppercase tracking-[0.1em] text-espresso/40">{hoursLabel(moment.hoursAgo)}</p>
                    </div>
                    <Badge tone="neutral" className="ml-auto">{Math.max(1, 24 - moment.hoursAgo)}h left</Badge>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <div className="h-14 w-14 shrink-0 overflow-hidden border border-espresso/20">
                      <CoverArt theme={album?.theme ?? fallbackTheme} title={track?.title ?? ""} seed={moment.id} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[10.5px] font-bold text-espresso">{track?.title}</p>
                      <p className="line-clamp-2 text-[9.5px] leading-snug text-espresso/55">{moment.caption}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setRevealed(!revealed)} className="mt-2 text-[8.5px] font-extrabold uppercase tracking-[0.1em] text-rose">
                    {revealed ? "Hide reactions" : `React · ${Object.values(moment.reactions).reduce((a, b) => a + b, 0)}`}
                  </button>
                  {revealed ? (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {Object.entries(moment.reactions).map(([emoji, count]) => (
                        <span key={emoji} className="border border-espresso/15 px-1.5 py-0.5 text-[9px] text-espresso/60">
                          {emoji} {count}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
