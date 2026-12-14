"use client";

import { Pause, Play } from "lucide-react";
import { usePlayer } from "@/components/providers/PlayerProvider";
import type { Track } from "@/lib/data";
import { cn } from "@/lib/utils";

export function PlayToggle({
  track,
  list,
  size = "md",
  variant = "lime",
  className,
  label,
}: {
  track: Track;
  list?: Track[];
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "lime" | "cream" | "glass" | "ink";
  className?: string;
  label?: string;
}) {
  const { current, isPlaying, toggleTrack } = usePlayer();
  const isCurrent = current?.id === track.id;
  const showingPause = isCurrent && isPlaying;

  const sizes = {
    sm: "h-8 w-8",
    md: "h-11 w-11",
    lg: "h-14 w-14",
    xl: "h-16 w-16",
  };
  const iconSizes = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
    xl: "h-6 w-6",
  };
  const variants = {
    lime: "bg-espresso text-lime border border-espresso shadow-press hover:bg-espresso-800",
    cream: "bg-paper text-espresso border border-espresso/25 shadow-stamp hover:border-espresso/50",
    glass:
      "border border-paper/35 bg-espresso/60 text-paper hover:border-paper/70 hover:bg-lime hover:text-espresso",
    ink: "bg-espresso/85 text-paper hover:bg-espresso",
  };

  return (
    <button
      type="button"
      aria-label={label ?? (showingPause ? `Pause ${track.title}` : `Play ${track.title}`)}
      onClick={(event) => {
        event.stopPropagation();
        toggleTrack(track, list);
      }}
      className={cn(
        "press inline-flex shrink-0 items-center justify-center rounded-full",
        sizes[size],
        variants[variant],
        className,
      )}
    >
      {showingPause ? (
        <Pause className={iconSizes[size]} fill="currentColor" strokeWidth={0} />
      ) : (
        <Play className={cn(iconSizes[size], "translate-x-[1px]")} fill="currentColor" strokeWidth={0} />
      )}
    </button>
  );
}
