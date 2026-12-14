"use client";

import Link from "next/link";
import { ListMusic, X } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { usePlayer } from "@/components/providers/PlayerProvider";
import { Equalizer } from "@/components/ui/primitives";
import { formatTime, getAlbum, getArtist } from "@/lib/data";
import { cn } from "@/lib/utils";

export function QueuePanel() {
  const {
    current,
    queue,
    index,
    queueOpen,
    setQueueOpen,
    isPlaying,
    jumpTo,
    removeFromQueue,
  } = usePlayer();

  if (!queueOpen) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Close queue"
        onClick={() => setQueueOpen(false)}
        className="fixed inset-0 z-[54] animate-fade bg-espresso/35 lg:hidden"
      />
      <aside
        role="dialog"
        aria-label="Play queue"
        className="fixed bottom-[calc(var(--nav-h)+58px)] right-0 top-0 z-[55] flex w-full max-w-[404px] animate-panel-in flex-col border-l-2 border-espresso/20 bg-paper shadow-[-8px_0_0_-4px_rgba(36,26,27,0.08)] lg:bottom-[var(--player-h)]"
      >
        <div className="flex items-center justify-between border-b border-espresso/12 px-5 py-3.5">
          <div>
            <p className="eyebrow text-[8.5px] text-espresso/35">Playing next</p>
            <h2 className="mt-1 text-[17px] font-bold tracking-[-0.02em] text-espresso">
              The queue
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex items-center gap-1.5 rounded-[4px] border border-espresso/15 px-2 py-1 text-[10px] font-bold tabular-nums text-espresso/50">
              <ListMusic className="h-3 w-3" />
              {queue.length}
            </span>
            <button
              type="button"
              onClick={() => setQueueOpen(false)}
              aria-label="Close queue"
              className="press flex h-8 w-8 items-center justify-center rounded-[4px] text-espresso/50 hover:bg-espresso/[0.06] hover:text-espresso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-3">
          {current ? (
            <>
              <p className="px-2 pb-1.5 text-[8.5px] font-extrabold uppercase tracking-[0.18em] text-espresso/30">
                Now playing
              </p>
              <div className="mb-4 flex items-center gap-2.5 rounded-[6px] border border-espresso/15 bg-lime/50 p-2">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[4px] border border-espresso/20">
                  <CoverArt
                    theme={getAlbum(current.albumId)?.theme ?? getArtist(current.artistId)!.theme}
                    title={current.title}
                    seed={current.id}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold text-espresso">{current.title}</p>
                  <p className="truncate text-[10.5px] text-espresso/50">
                    {getArtist(current.artistId)?.name}
                  </p>
                </div>
                <span className="pr-1 text-coral">
                  <Equalizer paused={!isPlaying} />
                </span>
              </div>

              <p className="px-2 pb-1.5 text-[8.5px] font-extrabold uppercase tracking-[0.18em] text-espresso/30">
                Up next
              </p>
              <div>
                {queue.map((track, position) => {
                  if (position === index) return null;
                  const artist = getArtist(track.artistId);
                  const album = getAlbum(track.albumId);
                  return (
                    <div
                      key={`${track.id}-${position}`}
                      className="group flex items-center gap-2 rounded-[4px] px-2 py-1.5 transition-colors hover:bg-espresso/[0.045]"
                    >
                      <button
                        type="button"
                        onClick={() => jumpTo(position)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={cn(
                            "folio w-4 shrink-0 text-center text-[9px]",
                            position < index ? "text-espresso/20" : "text-espresso/35",
                          )}
                        >
                          {String(position + 1).padStart(2, "0")}
                        </span>
                        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-[4px] border border-espresso/12">
                          <CoverArt
                            theme={album?.theme ?? artist!.theme}
                            title={track.title}
                            seed={track.id}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-bold text-espresso/90">
                            {track.title}
                          </span>
                          <span className="block truncate text-[10px] text-espresso/45">
                            {artist?.name}
                          </span>
                        </span>
                      </button>
                      <span className="text-[9.5px] tabular-nums text-espresso/25">
                        {formatTime(track.durationSec)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromQueue(position)}
                        aria-label={`Remove ${track.title} from queue`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] text-espresso/25 opacity-0 transition-opacity hover:bg-espresso/[0.08] hover:text-espresso group-hover:opacity-100 group-focus-within:opacity-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>

        <div className="border-t border-espresso/12 px-4 py-3.5">
          <Link
            href="/explore"
            onClick={() => setQueueOpen(false)}
            className="press flex items-center justify-between rounded-[5px] border border-espresso/18 px-3 py-2.5 text-[11.5px] font-bold text-espresso/60 hover:border-espresso/45 hover:text-espresso"
          >
            Find something else to play
            <span aria-hidden="true" className="text-espresso/30">
              →
            </span>
          </Link>
        </div>
      </aside>
    </>
  );
}
