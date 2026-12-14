"use client";

import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

const styleWithFill = (percent: number, fill: string) =>
  ({
    "--value": `${Math.min(100, Math.max(0, percent))}%`,
    "--slider-fill": fill,
  }) as CSSProperties;

export function SeekSlider({
  value,
  max,
  onSeek,
  className,
  label = "Seek",
}: {
  value: number;
  max: number;
  onSeek: (seconds: number) => void;
  className?: string;
  label?: string;
}) {
  const safeMax = max > 0 ? max : 1;
  return (
    <input
      type="range"
      aria-label={label}
      min={0}
      max={safeMax}
      step={1}
      value={Math.min(value, safeMax)}
      onChange={(event) => onSeek(Number(event.target.value))}
      className={cn("slider", className)}
      style={styleWithFill((value / safeMax) * 100, "#AC5A72")}
    />
  );
}

export function VolumeSlider({
  value,
  onChange,
  className,
}: {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}) {
  return (
    <input
      type="range"
      aria-label="Volume"
      min={0}
      max={100}
      step={1}
      value={Math.round(value * 100)}
      onChange={(event) => onChange(Number(event.target.value) / 100)}
      className={cn("slider", className)}
      style={styleWithFill(value * 100, "#92745B")}
    />
  );
}
