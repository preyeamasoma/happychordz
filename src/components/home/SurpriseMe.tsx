"use client";

import { Shuffle } from "lucide-react";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { artists, tracks } from "@/lib/data";

export function SurpriseMe() {
  const { playTrack, current } = usePlayer();
  const { pushToast } = useToast();

  return (
    <button
      type="button"
      onClick={() => {
        const pool = tracks.filter((track) => track.id !== current?.id);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const artist = artists.find((item) => item.id === picked.artistId);
        playTrack(picked);
        pushToast({
          title: "Surprise — enjoy",
          description: `${picked.title} · ${artist?.name}`,
          accent: "violet",
        });
      }}
      className="group mt-4 flex w-full items-center justify-between gap-3 rounded-xl border border-lime/25 bg-lime/[0.07] px-4 py-3 text-left transition-all duration-300 hover:border-lime/45 hover:bg-lime/[0.12]"
    >
      <span>
        <span className="block text-[12px] font-semibold uppercase tracking-[0.14em] text-leaf">
          Surprise me
        </span>
        <span className="mt-0.5 block text-[12px] text-secondary">
          One random track from the catalogue
        </span>
      </span>
      <Shuffle className="h-4 w-4 text-leaf transition-transform duration-500 group-hover:rotate-180" />
    </button>
  );
}
