import { cn } from "@/lib/utils";

/**
 * VibeRooms mark — a listening booth: an arched doorway with three chord
 * bars inside it and a live signal dot. Drawn as one continuous stroke so it
 * stays legible from 16px (nav) to 72px (room hero).
 */
export function VibeRoomsMark({
  className,
  live = true,
}: {
  className?: string;
  live?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("h-6 w-6", className)}
    >
      {/* booth arch */}
      <path
        d="M5.5 26.5V14.2C5.5 8.6 10.2 4 16 4s10.5 4.6 10.5 10.2v12.3"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* floor line */}
      <path
        d="M3 26.5h26"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.45"
      />
      {/* chord bars */}
      <path d="M11.6 22v-3.4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
      <path d="M16 22v-7.2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20.4 22v-4.8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
      {/* live signal */}
      {live ? (
        <circle cx="25.4" cy="6.6" r="2.6" fill="currentColor" className="animate-pulse" />
      ) : null}
    </svg>
  );
}

/** Wordmark for the press identity. */
export function HappychordzMark({ className }: { className?: string }) {
  return (
    <span className={cn("display text-[1.05rem] leading-none", className)}>
      happychordz
      <span className="text-rose">.</span>
    </span>
  );
}
