"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CircleSlash2,
  Headphones,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { TrackList } from "@/components/cards/TrackRow";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { useLibrary } from "@/components/providers/LibraryProvider";
import { useToast } from "@/components/providers/ToastProvider";
import {
  albums,
  getArtist,
  moods,
  tracks,
  type Mood,
  type MoodId,
  type Track,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type Energy = "low" | "mid" | "high";

const energyOptions: { id: Energy; label: string; copy: string }[] = [
  { id: "low", label: "Low & slow", copy: "Soft edges, no rush." },
  { id: "mid", label: "Steady", copy: "Warm, moving, present." },
  { id: "high", label: "Fully charged", copy: "Windows down, volume up." },
];

const contexts = [
  { id: "solo", label: "Headphones", icon: Headphones },
  { id: "room", label: "The room", icon: Headphones },
  { id: "out", label: "Out out", icon: Zap },
];

export function MoodMatch({ initialMood }: { initialMood?: string }) {
  const [selected, setSelected] = useState<MoodId[]>(
    initialMood ? [initialMood as MoodId] : ["golden"],
  );
  const [energy, setEnergy] = useState<Energy>("mid");
  const [freshEars, setFreshEars] = useState(false);
  const [context, setContext] = useState("solo");
  const { liked } = useLibrary();
  const { pushToast } = useToast();

  const chosen = useMemo(
    () => moods.filter((mood) => selected.includes(mood.id)),
    [selected],
  );

  const primary: Mood = chosen[0] ?? moods[0];

  const mix = useMemo(() => {
    const pool = freshEars ? tracks.filter((track) => !liked.includes(track.id)) : tracks;
    if (!chosen.length) return [];
    const scored = pool.map((track) => {
      const hits = chosen.filter((mood) => track.moods.includes(mood.id));
      let score = hits.length * 12;
      const energyMatch = chosen.some((mood) => mood.energy === energy);
      if (energyMatch) score += 5;
      if (energy === "high" && track.moods.includes("electric")) score += 3;
      if (energy === "high" && track.moods.includes("sweat")) score += 2;
      if (energy === "low" && track.moods.includes("softfocus")) score += 2;
      if (energy === "low" && track.moods.includes("rainy")) score += 1;
      if (context === "out" && (track.moods.includes("sweat") || track.moods.includes("electric"))) {
        score += 2;
      }
      if (context === "solo" && (track.moods.includes("softfocus") || track.moods.includes("rainy"))) {
        score += 1;
      }
      return { track, hits, score: score + track.plays / 2_000_000 };
    });
    return scored
      .filter((entry) => entry.hits.length > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 16);
  }, [chosen, energy, freshEars, liked, context]);

  const list = mix.map((entry) => entry.track) as Track[];

  const toggleMood = (id: MoodId) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [prev[1], prev[2], id];
      return [...prev, id];
    });
  };

  const reset = () => {
    setSelected([]);
    setEnergy("mid");
    setFreshEars(false);
    setContext("solo");
    pushToast({
      title: "MoodMatch reset",
      description: "Start again with a fresh feeling.",
      accent: "violet",
    });
  };

  const mixTitle = !chosen.length
    ? "Waiting for a feeling"
    : chosen.length === 1
      ? `${chosen[0].name}${energy === "high" ? ", turned up." : energy === "low" ? ", quietly." : ", in motion."}`
      : "Mixed feelings, sorted.";

  const match = list.length
    ? Math.max(...mix.map((entry) => Math.min(99, 62 + entry.hits.length * 10 + (entry.hits.some((mood) => mood.energy === energy) ? 6 : 0))))
    : 0;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-hero border border-cream/10 bg-ink-950 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            background: `radial-gradient(70% 110% at 88% 0%, ${primary.accent}30 0%, transparent 55%), radial-gradient(60% 100% at 0% 100%, ${primary.theme.b}1c 0%, transparent 55%)`,
          }}
        />
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.12] mix-blend-overlay" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2 text-secondary">
              <Sparkles className="h-3 w-3 text-violet" />
              MoodMatch beta
            </p>
            <h1 className="mt-3 font-display text-[clamp(38px,6vw,68px)] font-bold leading-[0.9] tracking-tightest text-cream">
              Tell us how
              <br />
              <span className="text-gradient">it should feel.</span>
            </h1>
            <p className="mt-4 max-w-[500px] text-[13.5px] leading-relaxed text-secondary">
              Pick up to three moods. Set the energy. MoodMatch scores every track against your
              answers and hands you a sequencer, not a slot machine.
            </p>
          </div>
          <Link
            href="/explore"
            className="group inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary transition-colors hover:text-cream"
          >
            Or browse the catalogue
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
        <div className="min-w-0 space-y-5">
          <section className="rounded-panel border border-cream/[0.08] bg-cream/[0.02] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                  01 — The feeling
                </p>
                <p className="mt-1 text-[13px] text-secondary">Choose up to three.</p>
              </div>
              <span className="text-[12px] tabular-nums text-secondary">{selected.length}/3</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {moods.map((mood) => {
                const active = selected.includes(mood.id);
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => toggleMood(mood.id)}
                    aria-pressed={active}
                    className={cn(
                      "on-dark group relative overflow-hidden rounded-2xl border p-3 text-left transition-all duration-300",
                      active
                        ? "border-cream/50 ring-1 ring-cream/30"
                        : "border-cream/10 hover:border-cream/25",
                    )}
                    style={{
                      background: active
                        ? `linear-gradient(150deg, ${mood.theme.a}3d 0%, ${mood.theme.base} 70%), ${mood.theme.base}`
                        : `linear-gradient(150deg, ${mood.theme.base} 0%, #141122 88%)`,
                    }}
                  >
                    <span
                      className="absolute -bottom-6 -right-6 h-16 w-16 rounded-full opacity-40 blur-[1px] transition-transform duration-500 group-hover:scale-110"
                      style={{ background: `${mood.accent}45` }}
                      aria-hidden="true"
                    />
                    {active ? (
                      <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-cream text-ink-950">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    ) : null}
                    <p className="relative font-display text-[14px] font-semibold leading-tight tracking-[-0.02em] text-cream">
                      {mood.name}
                    </p>
                    <p className="relative mt-1 text-[12px] uppercase tracking-[0.12em] text-secondary">
                      {mood.energy} energy
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-panel border border-cream/[0.08] bg-cream/[0.02] p-4 sm:p-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
              02 — The energy
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {energyOptions.map((option) => {
                const active = energy === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setEnergy(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-colors",
                      active
                        ? "border-lime/40 bg-lime/[0.08]"
                        : "border-cream/10 bg-cream/[0.02] hover:border-cream/20",
                    )}
                  >
                    <span
                      className={cn(
                        "flex items-center gap-1.5 text-[12px] font-semibold",
                        active ? "text-leaf" : "text-cream/70",
                      )}
                    >
                      <Zap className="h-3 w-3" />
                      {option.label}
                    </span>
                    <span className="mt-1 block text-[12px] leading-snug text-secondary">
                      {option.copy}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-cream/[0.06] pt-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {contexts.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setContext(item.id)}
                      aria-pressed={context === item.id}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[12px] transition-colors",
                        context === item.id
                          ? "border-cream/40 bg-cream text-ink-950"
                          : "border-cream/10 text-secondary hover:text-cream",
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setFreshEars((prev) => !prev)}
                aria-pressed={freshEars}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[12px] transition-colors",
                  freshEars
                    ? "border-aqua/35 bg-aqua/10 text-aqua"
                    : "border-cream/10 text-secondary hover:text-cream",
                )}
              >
                <CircleSlash2 className="h-3 w-3" />
                Skip liked songs
              </button>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <p className="text-[12px] text-secondary">
              {chosen.length
                ? `Scoring ${tracks.length} tracks against ${chosen.map((mood) => mood.name).join(", ")}.`
                : "Pick a mood to wake the match engine."}
            </p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        <div className="min-w-0 lg:sticky lg:top-[92px]">
          <div
            className="on-dark relative overflow-hidden rounded-hero border border-cream/10"
            style={{
              background: `radial-gradient(80% 90% at 90% 0%, ${primary.accent}2a 0%, transparent 55%), ${primary.theme.base}`,
            }}
          >
            <div className="pointer-events-none absolute inset-0 grain opacity-[0.12] mix-blend-overlay" />
            <div className="relative p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-secondary">
                    <Sparkles className="h-3 w-3" />
                    Your match
                  </p>
                  <h2 className="mt-2 font-display text-[26px] font-semibold leading-[1.02] tracking-[-0.04em] text-cream">
                    {mixTitle}
                  </h2>
                  <p className="mt-1.5 text-[12px] text-secondary">
                    {list.length ? `${list.length} tracks · ${match}% fit` : "No tracks scored yet"}
                  </p>
                </div>
                <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-2xl shadow-lift">
                  <CoverArt
                    theme={primary.theme}
                    title={mixTitle}
                    seed={`mix-${selected.join("-") || "open"}-${energy}-${context}`}
                    meta={false}
                  />
                </div>
              </div>

              {!list.length ? (
                <div className="mt-6 rounded-2xl border border-dashed border-cream/15 px-4 py-8 text-center">
                  <p className="font-display text-[15px] font-semibold text-cream/70">
                    The room is quiet.
                  </p>
                  <p className="mx-auto mt-1.5 max-w-[260px] text-[12px] leading-relaxed text-secondary">
                    Choose a mood — or three — and this panel turns into a running order.
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <div className="rounded-2xl border border-cream/[0.09] bg-ink-950/30 p-1">
                    <TrackList list={list} header={false} showAlbum={false} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <PlayCollectionButton
                      tracks={list}
                      label="Play my mix"
                      playingLabel="Pause my mix"
                      className="flex-1 sm:flex-none"
                    />
                    <span className="flex items-center gap-1 rounded-full border border-cream/10 px-2.5 py-1.5 text-[12px] uppercase tracking-[0.14em] text-secondary">
                      {energy} · {context}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {chosen.map((mood) => (
                      <span
                        key={mood.id}
                        className="rounded-full border px-2.5 py-1 text-[12px]"
                        style={{
                          borderColor: `${mood.accent}44`,
                          backgroundColor: `${mood.accent}14`,
                          color: mood.accent,
                        }}
                      >
                        {mood.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative flex items-center justify-between border-t border-cream/[0.08] px-5 py-3">
              <p className="text-[12px] uppercase tracking-[0.16em] text-secondary">
                Re-scores instantly
              </p>
              <button
                type="button"
                onClick={() => {
                  const next = context === "solo" ? "room" : context === "room" ? "out" : "solo";
                  setContext(next);
                  pushToast({
                    title: "Context shifted",
                    description: `Scoring for ${next === "solo" ? "headphones" : next === "room" ? "the room" : "out out"}.`,
                    accent: "aqua",
                  });
                }}
                className="text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
              >
                Shift the room
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 px-1">
            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-cream/20" />
            <p className="text-[12px] leading-relaxed text-secondary">
              Scored from mood tags, energy and genre, with a small popularity nudge. Every
              choice is visible above — nothing hidden.
            </p>
          </div>
        </div>
      </div>

      {list.length ? (
        <section className="rounded-panel border border-cream/[0.07] bg-cream/[0.02] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Why these tracks
              </p>
              <p className="mt-1 text-[12px] text-secondary">
                Every result below hit at least one of your moods. The tags show the overlap.
              </p>
            </div>
            <Link
              href="/library"
              className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
            >
              Save what you like
              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {mix.slice(0, 6).map(({ track, hits }) => {
              const artist = getArtist(track.artistId);
              const album = albums.find((item) => item.id === track.albumId);
              return (
                <Link
                  key={track.id}
                  href={`/albums/${track.albumId}`}
                  className="group flex items-center gap-3 rounded-xl border border-cream/[0.06] bg-ink-950/25 p-2.5 transition-colors hover:border-cream/20"
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg">
                    <CoverArt theme={album?.theme ?? artist!.theme} title={track.title} seed={track.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-cream">{track.title}</p>
                    <p className="truncate text-[12px] text-secondary">{artist?.name}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap justify-end gap-1">
                    {hits.slice(0, 2).map((mood) => (
                      <span
                        key={mood.id}
                        className="rounded-full px-1.5 py-0.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-primary"
                        style={{ backgroundColor: `${mood.accent}22` }}
                      >
                        {mood.name.split(" ")[0]}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
