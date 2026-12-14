"use client";

import { Pause, Play } from "lucide-react";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { buttonStyles } from "@/components/ui/primitives";
import type { Track } from "@/lib/data";
import { cn } from "@/lib/utils";

export function PlayCollectionButton({
  tracks,
  label = "Play",
  playingLabel = "Pause",
  variant = "primary",
  size = "md",
  className,
}: {
  tracks: Track[];
  label?: string;
  playingLabel?: string;
  variant?: "primary" | "cream" | "outline" | "ghost" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { current, isPlaying, playCollection, togglePlay } = usePlayer();
  const containsCurrent = Boolean(current && tracks.some((track) => track.id === current.id));
  const active = containsCurrent && isPlaying;

  if (!tracks.length) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (containsCurrent) {
          togglePlay();
          return;
        }
        playCollection(tracks);
      }}
      className={buttonStyles({ variant, size, className: cn("group", className) })}
      aria-label={active ? playingLabel : label}
    >
      {active ? (
        <Pause className="h-4 w-4" fill="currentColor" strokeWidth={0} />
      ) : (
        <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
      )}
      {active ? playingLabel : label}
    </button>
  );
}
