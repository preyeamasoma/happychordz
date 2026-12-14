"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock3,
  Headphones,
  Lock,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Radio,
  Send,
  SkipBack,
  SkipForward,
  Sparkles,
  Users,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { ShareButton } from "@/components/ui/ShareButton";
import { Avatar, Equalizer, Stamp } from "@/components/ui/primitives";
import { SeekSlider } from "@/components/player/Slider";
import { useToast } from "@/components/providers/ToastProvider";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { useRoomSession } from "./useRoomSession";
import {
  formatCount,
  getArtist,
  getRoom,
  getTrack,
  rooms,
  tracks,
} from "@/lib/data";
import { cn } from "@/lib/utils";

function formatClock(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function isoTime(at: number) {
  if (!at) return "—";
  return new Date(at).toISOString().slice(11, 16);
}

export function RoomView({ roomId }: { roomId: string }) {
  const room = getRoom(roomId)!;
  const session = useRoomSession(room);
  const {
    transport,
    playback,
    currentTrack,
    currentDuration,
    currentPositionMs,
    queueTracks,
    messages,
    participants,
    suggestions,
    reactions,
    joined,
    following,
    self,
    play,
    pause,
    togglePlayback,
    seek,
    skip,
    goToTrack,
    sendChat,
    react,
    suggest,
    promote,
    join,
    leave,
    setFollowing,
  } = session;

  const { pushToast } = useToast();
  const {
    playTrack,
    seek: seekAudio,
    togglePlay: toggleLocal,
    current: playerTrack,
    isPlaying: playerPlaying,
  } = usePlayer();

  const [draft, setDraft] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [unlocked, setUnlocked] = useState(room.visibility === "public");
  const inputRef = useRef<HTMLInputElement>(null);
  const followedTrack = useRef<string>("");

  const host = getArtist(room.hostId)!;
  const nowArtist = currentTrack ? getArtist(currentTrack.artistId) : null;
  const related = rooms.filter((item) => item.id !== room.id).slice(0, 3);
  const listenerCount = room.listeners + (joined ? 1 : 0);
  const progressPercent =
    currentDuration > 0 ? Math.min(100, (currentPositionMs / currentDuration) * 100) : 0;

  const picks = useMemo(
    () => tracks.filter((track) => !session.queueIds.includes(track.id)).slice(0, 3),
    [session.queueIds],
  );

  const roster = useMemo(() => {
    if (!joined) return participants;
    return [{ ...self, role: "listener" as const }, ...participants.filter((p) => p.id !== self.id)];
  }, [joined, participants, self]);

  /* Local audio follows the shared clock once the listener opts in. */
  useEffect(() => {
    if (!following || !currentTrack) return;
    if (followedTrack.current === currentTrack.id) return;
    followedTrack.current = currentTrack.id;
    if (playerTrack?.id !== currentTrack.id) {
      playTrack(currentTrack, queueTracks);
      window.setTimeout(() => seekAudio(currentPositionMs / 1000), 260);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [following, currentTrack, playerTrack?.id, queueTracks, playTrack, seekAudio]);

  useEffect(() => {
    if (!following || !playerTrack || !currentTrack) return;
    if (playerTrack.id !== currentTrack.id) return;
    if (playback.isPlaying && !playerPlaying) toggleLocal();
    if (!playback.isPlaying && playerPlaying) toggleLocal();
  }, [following, playback.isPlaying, playerPlaying, playerTrack, currentTrack, toggleLocal]);

  const startAudio = () => {
    if (!currentTrack) return;
    const target = currentPositionMs / 1000;
    if (playerTrack?.id === currentTrack.id) {
      seekAudio(target);
      if (!playerPlaying) toggleLocal();
    } else {
      playTrack(currentTrack, queueTracks);
      window.setTimeout(() => seekAudio(target), 260);
    }
    setFollowing(true);
    if (!playback.isPlaying) play();
  };

  const stopAudio = () => {
    setFollowing(false);
    if (playerPlaying) toggleLocal();
  };

  const onJoin = () => {
    if (room.visibility === "private" && !unlocked) {
      if (inviteCode.trim().toUpperCase() !== (room.inviteCode ?? "").toUpperCase()) {
        pushToast({
          title: "That code does not open this booth",
          description: "Ask the host for the current invite code.",
          accent: "coral",
        });
        return;
      }
      setUnlocked(true);
    }
    join();
    pushToast({
      title: `You are in ${room.name}`,
      description: "The shared clock is synced. The chat is open.",
      accent: "lime",
    });
  };

  const onSend = (event: FormEvent) => {
    event.preventDefault();
    if (!joined) {
      onJoin();
      return;
    }
    sendChat(draft);
    setDraft("");
    inputRef.current?.focus();
  };

  const accent = room.theme.a;

  return (
    <div>
      <Link
        href="/social"
        className="mb-5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-espresso/40 transition-colors hover:text-espresso"
      >
        <ArrowLeft className="h-3 w-3" />
        All booths
      </Link>

      <div className="room-dark relative overflow-hidden rounded-hero border-2 border-paper/15 p-4 shadow-[10px_10px_0_-2px_rgba(36,26,27,0.22)] sm:p-6 lg:p-8">
        <div className="grain pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-soft-light" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[360px] w-[360px] rounded-full opacity-25 blur-[90px]"
          style={{ background: accent }}
          aria-hidden="true"
        />

        {/* Masthead ------------------------------------------------- */}
        <header className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="stamp text-rose">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-rose" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose" />
                </span>
                {room.isLive ? "Live" : "Replay"}
              </span>
              <span className="rounded-[3px] border border-paper/25 px-2 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-paper/60">
                {room.genre.replace("-", " ")}
              </span>
              {room.visibility === "private" ? (
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-clay/50 px-2 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-clay">
                  <Lock className="h-2.5 w-2.5" />
                  Invite only
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-paper/20 px-2 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-paper/45">
                  <Radio className="h-2.5 w-2.5" />
                  Public booth
                </span>
              )}
              <span className="folio text-[11px] text-paper/30">
                Room {String(rooms.findIndex((r) => r.id === room.id) + 1).padStart(2, "0")} /{" "}
                {String(rooms.length).padStart(2, "0")}
              </span>
            </div>

            <h1 className="display mt-3 text-[clamp(34px,5.2vw,60px)] leading-[0.92] text-paper">
              {room.name}
            </h1>

            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-paper/45">
              hosted by{" "}
              <Link
                href={`/artists/${host.id}`}
                className="inline-flex items-center gap-1.5 font-bold text-paper/80 underline decoration-paper/25 underline-offset-4 hover:text-lime"
              >
                <Avatar name={host.name} tone={host.accent} className="h-5 w-5 border-paper/50 text-[8px]" />
                {host.name}
              </Link>
              <span className="h-1 w-1 rounded-full bg-paper/25" />
              {room.vibe}
              <span className="h-1 w-1 rounded-full bg-paper/25" />
              started {isoTime(Date.parse(room.startedAt))}
            </p>

            <p className="mt-4 max-w-[520px] text-[13px] leading-relaxed text-paper/55">
              {room.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={joined ? leave : onJoin}
                aria-pressed={joined}
                className={cn(
                  "press inline-flex h-10 items-center gap-2 rounded-[6px] border px-4 text-[12px] font-bold",
                  joined
                    ? "border-leaf/50 bg-lime text-espresso"
                    : "border-paper/30 bg-paper text-espresso hover:bg-lime",
                )}
              >
                {joined ? <Check className="h-3.5 w-3.5" /> : <Users className="h-3.5 w-3.5" />}
                {joined ? "In the booth" : "Join the booth"}
              </button>

              <button
                type="button"
                onClick={following ? stopAudio : startAudio}
                className={cn(
                  "press inline-flex h-10 items-center gap-2 rounded-[6px] border px-4 text-[12px] font-bold",
                  following
                    ? "border-rose bg-rose text-paper"
                    : "border-paper/25 text-paper/70 hover:border-paper/55 hover:text-paper",
                )}
              >
                <Headphones className="h-3.5 w-3.5" />
                {following ? "Listening here" : "Listen on this device"}
              </button>

              <ShareButton
                path={`/social/${room.id}`}
                label="Invite"
                className="h-10 rounded-[6px] border-paper/25 px-4 text-paper/60 hover:border-paper/55 hover:text-paper"
              />
            </div>

            {/* Shared-clock transport ------------------------------ */}
            <div className="mt-5 flex items-center gap-3 rounded-[6px] border border-paper/15 bg-paper/[0.05] px-3 py-2.5">
              <span className="text-lime">
                <Equalizer paused={!playback.isPlaying} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold text-paper">
                  {currentTrack?.title ?? "The booth is quiet"}
                </p>
                <p className="truncate text-[10px] text-paper/40">
                  {nowArtist?.name ?? "—"} · shared clock{" "}
                  <span className="tabular-nums text-paper/60">
                    {formatClock(currentPositionMs)} / {formatClock(currentDuration)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={playback.isPlaying ? "Pause the room" : "Play the room"}
                className="press flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] bg-paper text-espresso"
              >
                {playback.isPlaying ? (
                  <Pause className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
                )}
              </button>
            </div>
          </div>

          {/* Sleeve ------------------------------------------------- */}
          <div className="relative mx-auto w-full max-w-[340px]">
            <span
              className="display pointer-events-none absolute -left-6 -top-10 select-none text-[112px] leading-none text-paper/[0.06]"
              aria-hidden="true"
            >
              {String(rooms.findIndex((r) => r.id === room.id) + 1).padStart(2, "0")}
            </span>
            <div className="absolute inset-10 rounded-full bg-lime/20 blur-[60px]" aria-hidden="true" />
            <div className="group relative rotate-[1.5deg] overflow-hidden rounded-[8px] border border-paper/20 shadow-[12px_14px_0_-4px_rgba(0,0,0,0.45)] transition-transform duration-700 hover:rotate-0">
              <div className="aspect-square">
                <CoverArt theme={room.theme} title={room.name} seed={room.id} meta />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {roster.slice(0, 5).map((person) => (
                    <Avatar
                      key={person.id}
                      name={person.name}
                      tone={person.tone}
                      className="h-7 w-7 border-2 border-espresso-950 text-[8px]"
                    />
                  ))}
                </div>
                <span className="rounded-[3px] border border-paper/25 bg-black/50 px-2 py-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-paper/75">
                  {formatCount(listenerCount)} in
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[9px] uppercase tracking-[0.16em] text-paper/30">
              <span>Booth artwork · {host.origin}</span>
              <span className="folio">{formatCount(listenerCount)}</span>
            </div>
          </div>
        </header>

        {/* Sync banner --------------------------------------------- */}
        <div className="relative mt-7 border-y border-paper/15 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[9.5px] font-bold uppercase tracking-[0.14em] text-paper/40">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3 w-3 text-lime" />
              {transport.kind === "local" ? "Cross-tab booth" : "Realtime booth"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-paper/55">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  transport.available ? "bg-lime" : "bg-rose",
                )}
              />
              {transport.available ? "Synchronised" : "Local only"} · rev {playback.revision}
            </span>
            <span className="tabular-nums">
              drift tolerance {Math.round(250)}ms · position computed from the clock
            </span>
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-paper/30">{transport.note}</p>
        </div>

        <div className="relative mt-6 grid gap-5 xl:grid-cols-[1.32fr_0.68fr] xl:items-start">
          {/* Main column ------------------------------------------- */}
          <div className="min-w-0 space-y-5">
            {/* Transport */}
            <section className="surface-raised rounded-[8px] p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-[8.5px] text-paper/40">On the platter</p>
                <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-rose">
                  <span className="h-1 w-1 rounded-full bg-rose" />
                  {playback.isPlaying ? "Running" : "Paused"} · {isoTime(playback.updatedAt)}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-4">
                <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[5px] border border-paper/20">
                  {currentTrack ? (
                    <CoverArt
                      theme={nowArtist?.theme ?? room.theme}
                      title={currentTrack.title}
                      seed={currentTrack.id}
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="display truncate text-[22px] leading-tight text-paper">
                    {currentTrack?.title ?? "Nothing playing"}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-paper/45">
                    {nowArtist?.name ?? "—"}
                    {currentTrack ? ` · ${currentTrack.genre}` : ""}
                  </p>
                  {currentTrack ? (
                    <Link
                      href={`/albums/${currentTrack.albumId}`}
                      className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] text-clay hover:text-paper"
                    >
                      Open the sleeve
                      <ArrowUpRight className="h-2.5 w-2.5" />
                    </Link>
                  ) : null}
                </div>
                <span className="hidden shrink-0 rounded-[4px] border border-paper/20 px-2 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-paper/45 sm:block">
                  host holds the aux
                </span>
              </div>

              <div className="mt-4">
                <SeekSlider
                  value={Math.round(currentPositionMs / 1000)}
                  max={Math.round(currentDuration / 1000)}
                  onSeek={(seconds) => seek(seconds * 1000)}
                  label="Seek the room"
                />
                <div className="mt-1 flex items-center justify-between text-[10px] tabular-nums text-paper/40">
                  <span>{formatClock(currentPositionMs)}</span>
                  <span className="flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.14em]">
                    <span
                      className="h-px w-16 bg-paper/15"
                      style={{ background: `linear-gradient(to right, #CB7087 ${progressPercent}%, rgba(244,240,235,0.18) ${progressPercent}%)` }}
                    />
                    shared
                  </span>
                  <span>{formatClock(currentDuration)}</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => skip(-1)}
                    aria-label="Previous track in the room"
                    className="press flex h-9 w-9 items-center justify-center rounded-[5px] text-paper/55 hover:bg-paper/10 hover:text-paper"
                  >
                    <SkipBack className="h-4 w-4" fill="currentColor" strokeWidth={0} />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={playback.isPlaying ? "Pause the room" : "Play the room"}
                    className="press flex h-11 w-11 items-center justify-center rounded-[6px] border border-paper bg-paper text-espresso hover:bg-lime"
                  >
                    {playback.isPlaying ? (
                      <Pause className="h-4 w-4" fill="currentColor" strokeWidth={0} />
                    ) : (
                      <Play className="h-4 w-4 translate-x-[1.5px]" fill="currentColor" strokeWidth={0} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => skip(1)}
                    aria-label="Next track in the room"
                    className="press flex h-9 w-9 items-center justify-center rounded-[5px] text-paper/55 hover:bg-paper/10 hover:text-paper"
                  >
                    <SkipForward className="h-4 w-4" fill="currentColor" strokeWidth={0} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden text-[9px] uppercase tracking-[0.14em] text-paper/30 sm:block">
                    revision {playback.revision} · {playback.updatedBy.slice(0, 8)}
                  </span>
                  <button
                    type="button"
                    onClick={following ? stopAudio : startAudio}
                    className={cn(
                      "press inline-flex h-8 items-center gap-1.5 rounded-[5px] border px-2.5 text-[10px] font-bold uppercase tracking-[0.06em]",
                      following
                        ? "border-rose bg-rose/15 text-rose"
                        : "border-paper/20 text-paper/55 hover:border-paper/45 hover:text-paper",
                    )}
                  >
                    <Headphones className="h-3 w-3" />
                    {following ? "Following" : "Listen"}
                  </button>
                </div>
              </div>
            </section>

            {/* Queue */}
            <section>
              <div className="mb-2 flex items-end justify-between">
                <div>
                  <p className="eyebrow text-[8.5px] text-paper/35">The running order</p>
                  <h2 className="mt-1 text-[17px] font-bold text-paper">Room queue</h2>
                </div>
                <span className="folio text-[10px] text-paper/35">
                  {queueTracks.length} tracks
                </span>
              </div>
              <div className="surface rounded-[8px] p-1.5">
                {queueTracks.map((track, index) => {
                  const artist = getArtist(track.artistId);
                  const isCurrent = track.id === playback.trackId;
                  return (
                    <div
                      key={`${track.id}-${index}`}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-[5px] px-2 py-2 transition-colors",
                        isCurrent ? "bg-lime/10" : "hover:bg-paper/[0.05]",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => goToTrack(track.id)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        aria-label={`Play ${track.title} in the room`}
                      >
                        <span
                          className={cn(
                            "folio w-5 shrink-0 text-center text-[9px]",
                            isCurrent ? "text-lime" : "text-paper/30",
                          )}
                        >
                          {isCurrent ? "▶" : String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-[4px] border border-paper/15">
                          <CoverArt theme={artist!.theme} title={track.title} seed={track.id} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block truncate text-[12px] font-bold",
                              isCurrent ? "text-lime" : "text-paper/85",
                            )}
                          >
                            {track.title}
                          </span>
                          <span className="block truncate text-[10px] text-paper/40">
                            {artist?.name} · {track.genre}
                          </span>
                        </span>
                      </button>
                      {isCurrent ? (
                        <span className="hidden items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-rose sm:flex">
                          <Equalizer paused={!playback.isPlaying} className="h-2.5" />
                          on air
                        </span>
                      ) : null}
                      <span className="w-9 shrink-0 text-right text-[9.5px] tabular-nums text-paper/30">
                        {formatClock(track.durationSec * 1000)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Suggestions */}
            <section className="surface rounded-[8px] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow text-[8.5px] text-paper/35">Open the floor</p>
                  <h2 className="mt-1 text-[15px] font-bold text-paper">Suggest a track</h2>
                </div>
                <Sparkles className="h-4 w-4 text-clay" />
              </div>

              <div className="mt-3 space-y-1">
                {suggestions.length === 0 && picks.length === 0 ? (
                  <p className="text-[11px] text-paper/40">Nothing suggested yet.</p>
                ) : null}
                {suggestions.map((item) => {
                  const track = getTrack(item.trackId);
                  if (!track) return null;
                  const artist = getArtist(track.artistId);
                  const inQueue = session.queueIds.includes(track.id);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 rounded-[5px] px-1 py-1.5"
                    >
                      <span className="h-8 w-8 shrink-0 overflow-hidden rounded-[4px] border border-paper/15">
                        <CoverArt theme={artist!.theme} title={track.title} seed={track.id} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11.5px] font-bold text-paper/85">
                          {track.title}
                        </span>
                        <span className="block truncate text-[9.5px] text-paper/35">
                          suggested by {item.author}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => promote(track.id)}
                        disabled={inQueue}
                        className="press inline-flex h-7 items-center gap-1 rounded-[4px] border border-paper/20 px-2 text-[9px] font-bold uppercase tracking-[0.1em] text-paper/60 hover:border-lime hover:text-lime disabled:opacity-40"
                      >
                        {inQueue ? "Queued" : "Add"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 border-t border-paper/10 pt-3">
                <p className="text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-paper/25">
                  From your library
                </p>
                <div className="mt-2 grid gap-1 sm:grid-cols-3">
                  {picks.map((track) => {
                    const artist = getArtist(track.artistId);
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => suggest(track)}
                        className="group flex items-center gap-2 rounded-[4px] border border-paper/12 p-1.5 text-left transition-colors hover:border-paper/35 hover:bg-paper/[0.04]"
                      >
                        <span className="h-7 w-7 shrink-0 overflow-hidden rounded-[3px]">
                          <CoverArt theme={artist!.theme} title={track.title} seed={track.id} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[10.5px] font-bold text-paper/70">
                            {track.title}
                          </span>
                          <span className="block truncate text-[8.5px] text-paper/30">
                            {artist?.name}
                          </span>
                        </span>
                        <Plus className="h-3 w-3 shrink-0 text-paper/30 group-hover:text-lime" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar ----------------------------------------------- */}
          <aside className="min-w-0 space-y-4 xl:sticky xl:top-[84px]">
            {/* Chat */}
            <section className="surface relative overflow-hidden rounded-[8px]">
              <div className="flex items-center justify-between border-b border-paper/12 px-4 py-3">
                <p className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-paper/45">
                  <MessageCircle className="h-3 w-3" />
                  Booth chat
                </p>
                <span className="text-[9px] tabular-nums text-paper/30">
                  {messages.length} messages
                </span>
              </div>

              {/* Reactions */}
              <div className="pointer-events-none absolute inset-x-0 bottom-[92px] top-10 overflow-hidden">
                {reactions.map((reaction, index) => (
                  <span
                    key={reaction.id}
                    className="absolute animate-rise text-lg"
                    style={{
                      left: `${12 + ((index * 37) % 68)}%`,
                      bottom: `${8 + (index % 3) * 18}%`,
                    }}
                    aria-hidden="true"
                  >
                    {reaction.emoji}
                  </span>
                ))}
              </div>

              <div className="max-h-[290px] space-y-3 overflow-y-auto px-4 py-4">
                {messages.map((message) => {
                  const mine = message.authorId === "self";
                  return (
                    <div
                      key={message.id}
                      className={cn("flex items-start gap-2", mine && "flex-row-reverse")}
                    >
                      <Avatar
                        name={message.author}
                        tone={message.tone}
                        className="mt-0.5 h-6 w-6 shrink-0 border-paper/40 text-[8px]"
                      />
                      <div className={cn("min-w-0 max-w-[86%]", mine && "text-right")}>
                        <p className="flex items-center gap-1.5 text-[9px] text-paper/30">
                          <span
                            className={cn(
                              "font-bold",
                              mine ? "text-lime" : "text-paper/60",
                            )}
                          >
                            {message.author}
                          </span>
                          {message.role === "host" ? (
                            <span className="rounded-[2px] bg-gold/20 px-1 py-0.5 text-[7px] font-extrabold uppercase tracking-[0.12em] text-gold">
                              host
                            </span>
                          ) : null}
                          <span className="tabular-nums text-paper/20">{isoTime(message.at)}</span>
                        </p>
                        <p
                          className={cn(
                            "mt-1 inline-block rounded-[5px] px-2.5 py-1.5 text-[11px] leading-relaxed",
                            mine
                              ? "bg-lime/15 text-paper/90"
                              : "bg-paper/[0.06] text-paper/70",
                          )}
                        >
                          {message.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 border-t border-paper/10 px-3 py-2">
                {["🫶", "🔥", "😭", "🎉"].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => react(emoji)}
                    aria-label={`React with ${emoji}`}
                    className="press flex h-7 w-8 items-center justify-center rounded-[4px] text-[13px] transition-colors hover:bg-paper/10"
                  >
                    {emoji}
                  </button>
                ))}
                <span className="ml-auto text-[8.5px] uppercase tracking-[0.14em] text-paper/25">
                  {joined ? "live" : "read only"}
                </span>
              </div>

              <form onSubmit={onSend} className="border-t border-paper/10 p-3">
                <div className="flex items-center gap-2 rounded-[5px] border border-paper/15 bg-black/20 px-2.5 py-1.5 transition-colors focus-within:border-lime/45">
                  <input
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={joined ? "Say something to the room…" : "Join the booth to talk…"}
                    aria-label="Room message"
                    maxLength={220}
                    className="h-8 min-w-0 flex-1 bg-transparent text-[11.5px] text-paper placeholder:text-paper/25 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={joined ? "Send message" : "Join the booth"}
                    className="press flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-paper text-espresso hover:bg-lime"
                  >
                    {joined ? <Send className="h-3 w-3" /> : <Users className="h-3 w-3" />}
                  </button>
                </div>
                <p className="mt-2 text-[9px] leading-relaxed text-paper/25">
                  Chat travels across tabs on this browser. Multi-device chat needs the configured
                  backend.
                </p>
              </form>
            </section>

            {/* Private gate / invite code */}
            {room.visibility === "private" ? (
              <section className="surface rounded-[8px] p-4">
                <p className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-clay">
                  <Lock className="h-3 w-3" />
                  Invite only
                </p>
                {unlocked ? (
                  <p className="mt-2 text-[11px] leading-relaxed text-paper/50">
                    Code accepted. Keep it inside the room — the host rotates it when the booth
                    closes.
                  </p>
                ) : (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      onJoin();
                    }}
                    className="mt-2 flex items-center gap-2"
                  >
                    <input
                      value={inviteCode}
                      onChange={(event) => setInviteCode(event.target.value)}
                      placeholder="Invite code"
                      aria-label="Invite code"
                      className="h-8 min-w-0 flex-1 rounded-[4px] border border-paper/20 bg-black/20 px-2 text-[11px] uppercase tracking-[0.12em] text-paper placeholder:normal-case placeholder:tracking-normal placeholder:text-paper/30 focus:border-lime/50 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="press h-8 shrink-0 rounded-[4px] bg-paper px-3 text-[10px] font-bold uppercase tracking-[0.1em] text-espresso hover:bg-lime"
                    >
                      Enter
                    </button>
                  </form>
                )}
                <p className="mt-2 text-[9px] text-paper/25">
                  Demo code: <span className="folio text-paper/45">{room.inviteCode}</span>
                </p>
              </section>
            ) : null}

            {/* Participants */}
            <section className="surface rounded-[8px] p-4">
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-paper/40">
                  In the booth
                </p>
                <span className="tabular-nums text-[9.5px] text-paper/30">
                  {formatCount(listenerCount)}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {roster.slice(0, 7).map((person) => {
                  const isHost = person.role === "host";
                  const isMe = person.id === self.id;
                  return (
                    <div key={person.id} className="flex items-center gap-2.5">
                      <Avatar
                        name={person.name}
                        tone={person.tone}
                        className="h-7 w-7 shrink-0 border-paper/35 text-[8px]"
                      />
                      <span className="min-w-0 flex-1 truncate text-[11px] text-paper/60">
                        {person.name}
                        {isMe ? <span className="ml-1 text-[9px] text-lime">· you</span> : null}
                      </span>
                      {isHost ? (
                        <span className="rounded-[2px] bg-gold/15 px-1.5 py-0.5 text-[7px] font-extrabold uppercase tracking-[0.12em] text-gold">
                          host
                        </span>
                      ) : (
                        <span className="text-[8px] uppercase tracking-[0.1em] text-paper/20">
                          listening
                        </span>
                      )}
                    </div>
                  );
                })}
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-paper/15 bg-paper/[0.04] text-[9px] text-paper/40">
                    +{Math.max(3, Math.round(room.listeners / 120))}
                  </span>
                  <span className="text-[10px] text-paper/30">more in the room</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-paper/10 pt-2.5">
                <span className="text-[8.5px] uppercase tracking-[0.14em] text-paper/25">
                  Moderation
                </span>
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: "Report sent to the host",
                      description: "Reports are reviewed in the room’s moderation log.",
                      accent: "violet",
                    })
                  }
                  className="press rounded-[3px] border border-paper/15 px-2 py-1 text-[8.5px] font-bold uppercase tracking-[0.1em] text-paper/45 hover:border-rose/60 hover:text-rose"
                >
                  Report a message
                </button>
              </div>
            </section>

            {/* Related */}
            <section className="surface rounded-[8px] p-4">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-paper/40">
                Other booths
              </p>
              <div className="mt-2 space-y-1">
                {related.map((item) => {
                  const itemHost = getArtist(item.hostId);
                  const itemTrack = getTrack(item.nowPlayingId);
                  return (
                    <Link
                      key={item.id}
                      href={`/social/${item.id}`}
                      className="group flex items-center gap-2.5 rounded-[5px] px-1 py-2 transition-colors hover:bg-paper/[0.05]"
                    >
                      <span className="h-9 w-9 shrink-0 overflow-hidden rounded-[4px] border border-paper/15">
                        <CoverArt theme={item.theme} title={item.name} seed={item.id} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-bold text-paper/65 group-hover:text-paper">
                          {item.name}
                        </span>
                        <span className="block truncate text-[9px] text-paper/30">
                          {itemTrack?.title} · {itemHost?.name}
                        </span>
                      </span>
                      <ArrowUpRight className="h-3 w-3 shrink-0 text-paper/20" />
                    </Link>
                  );
                })}
              </div>
            </section>

            <div className="flex items-center justify-between px-1">
              <Stamp className="border-paper/30 text-paper/35">Press · {room.vibe}</Stamp>
              <span className="folio text-[9px] text-paper/20">HC—ROOMS</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
