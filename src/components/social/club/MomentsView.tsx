"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  Clock3,
  Feather,
  Plus,
  Save,
  X,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { PlayToggle } from "@/components/ui/PlayToggle";
import { useSocial } from "@/components/providers/SocialProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Avatar } from "@/components/ui/primitives";
import { getAlbum, getArtist, getTrack, moods, tracks } from "@/lib/data";
import {
  getPerson,
  hoursLabel,
  MOMENT_BACKGROUNDS,
  MOMENT_REACTIONS,
  moments as seededMoments,
  fallbackTheme,
  type MomentBackground,
  type MusicMoment,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { ClubSection, PersonBadge } from "./ClubUI";

export function MomentsView() {
  const { moments, addMoment, reactToMoment, momentReactions, isSaved, saveDiscovery, mood, setMood } = useSocial();
  const { pushToast } = useToast();
  const [composerOpen, setComposerOpen] = useState(false);
  const [activePerson, setActivePerson] = useState<string>("all");
  const [trackId, setTrackId] = useState("afterglow-1");
  const [caption, setCaption] = useState("");
  const [background, setBackground] = useState<MomentBackground>("paper");

  const all = useMemo(() => {
    const live = moments.filter((moment) => !moment.createdAt || Date.now() - moment.createdAt < 1000 * 60 * 60 * 24);
    return [...live, ...seededMoments].sort((a, b) => a.hoursAgo - b.hoursAgo);
  }, [moments]);

  const storyPeople = useMemo(() => {
    const seen = new Set<string>();
    return all.filter((moment) => {
      if (seen.has(moment.personId)) return false;
      seen.add(moment.personId);
      return true;
    });
  }, [all]);

  const visible = activePerson === "all" ? all : all.filter((moment) => moment.personId === activePerson);

  const submit = () => {
    if (!trackId) return;
    addMoment({ trackId, caption, mood, background });
    pushToast({
      title: "Moment posted",
      description: "24 hours on the club wall. +25 VibePoints.",
      accent: "aqua",
    });
    setCaption("");
    setComposerOpen(false);
  };

  return (
    <div className="space-y-9">
      {/* Masthead ------------------------------------------------- */}
      <header className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
        <div>
          <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
            <span className="folio text-[11px] text-rose">03</span>
            <span className="h-px w-6 bg-espresso/25" />
            Music Moments · twenty-four hours a time
          </p>
          <h1 className="display mt-3 text-[clamp(42px,7.4vw,88px)] leading-[0.86] text-espresso">
            A song,
            <br />
            <span className="text-rose">then it&apos;s gone.</span>
          </h1>
          <p className="lede mt-4 max-w-[540px]">
            Post the record you cannot stop playing, say why, and let the club react. Every moment
            expires in a day — no archive, no algorithm, no pressure.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setComposerOpen((open) => !open)}
            className="press inline-flex h-11 items-center justify-center gap-2 border border-espresso bg-espresso px-4 text-[12px] font-bold text-paper hover:bg-espresso-800"
          >
            {composerOpen ? <X className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
            {composerOpen ? "Close composer" : "Post a Music Moment"}
          </button>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Live now" value={String(all.length).padStart(2, "0")} />
            <Stat label="Your posts" value={String(moments.length).padStart(2, "0")} />
            <Stat label="Expiry" value="24h" />
          </div>
        </div>
      </header>

      {/* Composer ------------------------------------------------- */}
      {composerOpen ? (
        <section className="ticket animate-ticket border-2 border-espresso/30 bg-paper-50 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.18em] text-espresso/45">
              <Feather className="h-3.5 w-3.5 text-rose" />
              New moment
            </p>
            <span className="text-[8.5px] uppercase tracking-[0.12em] text-espresso/35">Expires in 24h</span>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
            <div className="space-y-3">
              <label className="block">
                <span className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">The record</span>
                <select
                  value={trackId}
                  onChange={(event) => setTrackId(event.target.value)}
                  className="mt-1 h-10 w-full border border-espresso/25 bg-paper px-2.5 text-[12px] font-bold text-espresso outline-none focus:border-espresso"
                >
                  {tracks.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.title} — {getArtist(track.artistId)?.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">Why this one</span>
                <textarea
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  maxLength={140}
                  rows={3}
                  placeholder="One line. Make it count."
                  className="mt-1 w-full resize-none border border-espresso/25 bg-paper px-2.5 py-2 text-[12px] leading-relaxed text-espresso outline-none placeholder:text-espresso/30 focus:border-espresso"
                />
                <span className="mt-1 block text-right text-[8.5px] text-espresso/35">{caption.length}/140</span>
              </label>

              <div>
                <span className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">Mood</span>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {moods.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMood(item.id)}
                      className={cn(
                        "press border px-2 py-1 text-[9px] font-bold",
                        item.id === mood ? "border-espresso bg-espresso text-paper" : "border-espresso/20 text-espresso/55 hover:border-espresso/50",
                      )}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Preview */}
            <div>
              <span className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">Background</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {MOMENT_BACKGROUNDS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBackground(item.id)}
                    aria-pressed={background === item.id}
                    className={cn(
                      "press flex items-center gap-1.5 border px-2 py-1 text-[9px] font-bold",
                      background === item.id ? "border-espresso" : "border-espresso/20 text-espresso/55",
                    )}
                  >
                    <span className={cn("h-3 w-3 border border-espresso/20", item.className)} />
                    {item.label}
                  </button>
                ))}
              </div>

              <MomentPreview trackId={trackId} caption={caption} background={background} mood={mood} />

              <div className="mt-3 flex gap-2">
                <button type="button" onClick={submit} className="press inline-flex h-9 flex-1 items-center justify-center gap-1.5 bg-rose px-3 text-[11px] font-bold text-paper hover:bg-rose/90">
                  <Plus className="h-3.5 w-3.5" /> Post moment
                </button>
                <button type="button" onClick={() => setComposerOpen(false)} className="press inline-flex h-9 items-center border border-espresso/25 px-3 text-[11px] font-bold text-espresso/60">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Story rail ----------------------------------------------- */}
      <section>
        <div className="club-rail flex gap-3 overflow-x-auto pb-1">
          <button type="button" onClick={() => setActivePerson("all")} className="flex w-16 shrink-0 flex-col items-center gap-1">
            <span className={cn("flex h-14 w-14 items-center justify-center rounded-full border-2 text-[15px] font-extrabold", activePerson === "all" ? "border-rose bg-rose text-paper" : "border-espresso/25 bg-paper-50 text-espresso/60")}>
              All
            </span>
            <span className="text-[8px] font-bold uppercase tracking-[0.08em] text-espresso/45">Everyone</span>
          </button>
          {storyPeople.map((moment) => {
            const person = getPerson(moment.personId);
            if (!person) return null;
            const active = activePerson === person.id;
            return (
              <button key={person.id} type="button" onClick={() => setActivePerson(active ? "all" : person.id)} className="flex w-16 shrink-0 flex-col items-center gap-1">
                <span className={cn("flex h-14 w-14 items-center justify-center rounded-full border-2 p-[3px]", active ? "border-rose" : "border-espresso/20")}>
                  <Avatar name={person.name} tone={person.tone} className="h-full w-full border-0 text-[13px]" />
                </span>
                <span className={cn("w-full truncate text-center text-[8px] font-bold uppercase tracking-[0.06em]", active ? "text-rose" : "text-espresso/45")}>
                  {person.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Feed ----------------------------------------------------- */}
      <section>
        <ClubSection
          index="03"
          eyebrow={activePerson === "all" ? "The wall" : `Filtered · ${getPerson(activePerson)?.name ?? "member"}`}
          title="Moments on the wall"
          description="React with a stamp, save the song, or follow the person who found it."
          action={
            activePerson !== "all" ? (
              <button type="button" onClick={() => setActivePerson("all")} className="press inline-flex h-8 items-center gap-1.5 border border-espresso/25 px-2.5 text-[10px] font-bold text-espresso/60 hover:border-espresso/50">
                <X className="h-3 w-3" /> Clear filter
              </button>
            ) : undefined
          }
        />

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((moment) => (
            <MomentCard
              key={moment.id}
              moment={moment}
              reactions={momentReactions[moment.id] ?? []}
              onReact={reactToMoment}
              saved={isSaved(moment.trackId)}
              onSave={() => saveDiscovery(moment.trackId, moment.personId)}
            />
          ))}
        </div>
      </section>

      {/* Footer note ---------------------------------------------- */}
      <section className="flex flex-col items-start justify-between gap-3 border border-espresso/15 bg-paper-50 p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
          <div>
            <p className="text-[11px] font-bold text-espresso">Everything here self-destructs in 24 hours.</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-espresso/50">
              Moments are for the club, not the archive. Save a song to your discoveries if you want to keep it.
            </p>
          </div>
        </div>
        <Link href="/library" className="press inline-flex h-8 items-center gap-1.5 border border-espresso/25 px-2.5 text-[10px] font-bold text-espresso/60 hover:border-espresso/50">
          <Save className="h-3 w-3" /> Your saved songs
        </Link>
      </section>
    </div>
  );
}

function MomentCard({
  moment,
  reactions,
  onReact,
  saved,
  onSave,
}: {
  moment: MusicMoment;
  reactions: string[];
  onReact: (momentId: string, emoji: string) => void;
  saved: boolean;
  onSave: () => void;
}) {
  const person = getPerson(moment.personId);
  const track = getTrack(moment.trackId);
  const album = track ? getAlbum(track.albumId) : undefined;
  const artist = track ? getArtist(track.artistId) : undefined;
  const bg = MOMENT_BACKGROUNDS.find((item) => item.id === moment.background) ?? MOMENT_BACKGROUNDS[0];
  const dark = moment.background === "espresso" || moment.background === "rose" || moment.background === "clay";
  const ink = dark ? "text-paper" : "text-espresso";
  const soft = dark ? "text-paper/60" : "text-espresso/50";
  const totalReactions = Object.values(moment.reactions).reduce((sum, count) => sum + count, 0) + reactions.length;

  return (
    <article className={cn("ticket relative border-2 p-4", bg.className, dark ? "border-espresso/30" : "border-espresso/20")}>
      <div className="flex items-center gap-2.5">
        {person ? <PersonBadge name={person.name} tone={person.tone} online={person.online} size="h-9 w-9" /> : <Avatar name="Ada" tone="#CB7087" className="h-9 w-9" />}
        <div className="min-w-0 flex-1">
          <p className={cn("truncate text-[11.5px] font-extrabold", ink)}>
            {person?.name ?? "Ada Okafor"}
            {person ? <span className={cn("ml-1.5 text-[8.5px] font-normal", soft)}>@{person.handle}</span> : null}
          </p>
          <p className={cn("text-[8px] uppercase tracking-[0.12em]", soft)}>{hoursLabel(moment.hoursAgo)} · {Math.max(1, 24 - moment.hoursAgo)}h left</p>
        </div>
        <span className={cn("shrink-0 border px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.08em]", dark ? "border-paper/30 text-paper/70" : "border-espresso/25 text-espresso/55")}>
          {totalReactions} reactions
        </span>
      </div>

      <p className={cn("display mt-4 min-h-[72px] text-[21px] leading-[1.15]", ink)}>
        “{moment.caption}”
      </p>

      <div className={cn("mt-4 flex items-center gap-2.5 border p-2", dark ? "border-paper/20 bg-espresso/30" : "border-espresso/20 bg-paper/60")}>
        <div className="h-12 w-12 shrink-0 overflow-hidden border border-espresso/20">
          <CoverArt theme={album?.theme ?? fallbackTheme} title={track?.title ?? ""} seed={moment.id} />
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn("truncate text-[11px] font-extrabold", ink)}>{track?.title}</p>
          <p className={cn("truncate text-[9px]", soft)}>{artist?.name}</p>
        </div>
        {track ? <PlayToggle track={track} list={[track]} size="sm" variant={dark ? "cream" : "lime"} /> : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {MOMENT_REACTIONS.map((emoji) => {
          const base = moment.reactions[emoji] ?? 0;
          const active = reactions.includes(emoji);
          return (
            <button
              key={emoji}
              type="button"
              onClick={() => onReact(moment.id, emoji)}
              aria-pressed={active}
              className={cn(
                "press inline-flex items-center gap-1 border px-1.5 py-0.5 text-[9.5px] font-bold",
                active
                  ? "border-espresso bg-espresso text-paper"
                  : dark
                    ? "border-paper/25 text-paper/70 hover:border-paper/60"
                    : "border-espresso/20 text-espresso/55 hover:border-espresso/50",
              )}
            >
              {emoji} {base + (active ? 1 : 0)}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onSave}
          className={cn(
            "press ml-auto inline-flex items-center gap-1 border px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.08em]",
            saved
              ? "border-espresso bg-espresso text-paper"
              : dark
                ? "border-paper/25 text-paper/70 hover:border-paper/60"
                : "border-espresso/20 text-espresso/55 hover:border-espresso/50",
          )}
        >
          <Save className="h-2.5 w-2.5" /> {saved ? "Saved" : "Save song"}
        </button>
      </div>

      {person ? (
        <Link href={`/social/people/${person.id}`} className={cn("mt-3 inline-flex items-center gap-1 text-[8px] font-extrabold uppercase tracking-[0.12em]", soft, "hover:text-rose")}>
          Visit {person.name.split(" ")[0]} <ArrowUpRight className="h-2.5 w-2.5" />
        </Link>
      ) : null}
    </article>
  );
}

function MomentPreview({
  trackId,
  caption,
  background,
  mood,
}: {
  trackId: string;
  caption: string;
  background: MomentBackground;
  mood: string;
}) {
  const track = getTrack(trackId);
  const album = track ? getAlbum(track.albumId) : undefined;
  const bg = MOMENT_BACKGROUNDS.find((item) => item.id === background) ?? MOMENT_BACKGROUNDS[0];
  const dark = background === "espresso" || background === "rose" || background === "clay";
  const moodName = moods.find((item) => item.id === mood)?.name;
  return (
    <div className={cn("ticket mt-3 border-2 p-3", bg.className, dark ? "border-espresso/30" : "border-espresso/20")}>
      <div className="flex items-center gap-2">
        <div className="h-11 w-11 shrink-0 overflow-hidden border border-espresso/20">
          <CoverArt theme={album?.theme ?? fallbackTheme} title={track?.title ?? ""} seed={trackId} />
        </div>
        <div className="min-w-0">
          <p className={cn("truncate text-[10px] font-extrabold", dark ? "text-paper" : "text-espresso")}>{track?.title}</p>
          <p className={cn("truncate text-[8px]", dark ? "text-paper/60" : "text-espresso/50")}>{track ? getArtist(track.artistId)?.name : ""}</p>
        </div>
        <span className={cn("ml-auto shrink-0 border px-1.5 py-0.5 text-[7.5px] font-bold uppercase", dark ? "border-paper/30 text-paper/70" : "border-espresso/25 text-espresso/55")}>
          {moodName}
        </span>
      </div>
      <p className={cn("display mt-2 text-[15px] leading-tight", dark ? "text-paper" : "text-espresso")}>
        “{caption || "Your caption lands here."}”
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-espresso/15 bg-paper-50 px-2.5 py-2">
      <p className="text-[7.5px] font-extrabold uppercase tracking-[0.14em] text-espresso/40">{label}</p>
      <p className="folio mt-1 text-[18px] leading-none text-espresso">{value}</p>
    </div>
  );
}
