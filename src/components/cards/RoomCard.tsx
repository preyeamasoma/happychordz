import Link from "next/link";
import { ArrowUpRight, Headphones, Lock, Radio } from "lucide-react";
import { CoverArt } from "@/components/art/CoverArt";
import { Avatar, Equalizer } from "@/components/ui/primitives";
import { formatCount, getArtist, getTrack, type Room } from "@/lib/data";
import { cn } from "@/lib/utils";

export function RoomCard({
  room,
  index,
  className,
}: {
  room: Room;
  index?: number;
  className?: string;
}) {
  const host = getArtist(room.hostId);
  const track = getTrack(room.nowPlayingId);
  const artist = track ? getArtist(track.artistId) : null;

  return (
    <Link
      href={`/social/${room.id}`}
      className={cn(
        "lift group relative flex flex-col overflow-hidden rounded-[10px] border border-espresso/15 bg-paper-50",
        className,
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden border-b border-espresso/10">
        <CoverArt theme={room.theme} title={room.name} seed={room.id} />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/10 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="stamp border-rose bg-rose/15 text-lime backdrop-blur-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-lime" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime" />
            </span>
            {room.isLive ? "Live" : "Replay"}
          </span>
          {room.visibility === "private" ? (
            <span className="inline-flex items-center gap-1 rounded-[3px] border border-paper/40 bg-black/35 px-1.5 py-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-paper/85 backdrop-blur-sm">
              <Lock className="h-2.5 w-2.5" />
              Invite
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-[3px] border border-paper/30 bg-black/30 px-1.5 py-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-paper/70 backdrop-blur-sm">
              <Radio className="h-2.5 w-2.5" />
              Public
            </span>
          )}
        </div>

        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-[3px] border border-paper/30 bg-black/40 px-2 py-1 text-[9px] font-bold tabular-nums text-paper/85 backdrop-blur-sm">
          <Headphones className="h-3 w-3" />
          {formatCount(room.listeners)}
        </span>

        {typeof index === "number" ? (
          <span className="folio absolute bottom-2 left-3 text-[10px] text-paper/60">
            Room {String(index + 1).padStart(2, "0")}
          </span>
        ) : null}

        <span className="absolute bottom-2 right-3 flex items-center gap-2 text-[10px] text-paper/75">
          <Avatar name={host?.name ?? "Host"} tone={host?.accent ?? "#B98241"} className="h-5 w-5 border-paper/40 text-[7px]" />
          {host?.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="eyebrow text-[8px] text-clay">{room.genre.replace("-", " ")}</span>
          <span className="folio text-[9px] text-espresso/25">{room.vibe}</span>
        </div>

        <h3 className="mt-1.5 text-[17px] font-extrabold leading-[1.12] tracking-[-0.025em] text-espresso transition-colors group-hover:text-rose">
          {room.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-espresso/50">
          {room.topic}
        </p>

        <div className="mt-3 flex items-center gap-2 rounded-[4px] border border-espresso/10 bg-paper px-2 py-1.5">
          <span className="text-rose">
            <Equalizer paused={!room.isLive} className="h-2.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10.5px] font-bold text-espresso/80">
              {track?.title ?? "Between tracks"}
            </p>
            <p className="truncate text-[9px] text-espresso/35">{artist?.name}</p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-espresso/10 pt-2.5">
          <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-espresso/30">
            {room.startedAt ? "On air since " + room.startedAt.slice(11, 16) : "Open"}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-espresso/60 transition-colors group-hover:text-rose">
            Enter booth
            <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
