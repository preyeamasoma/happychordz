import { WaveMark } from "@/components/ui/primitives";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[62vh] flex-col items-center justify-center gap-5"
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-lime/15 blur-2xl" aria-hidden="true" />
        <span className="relative flex h-11 w-11 items-center justify-center rounded-[13px] bg-lime text-espresso shadow-[0_8px_24px_-10px_rgba(196,243,107,0.8)]">
          <WaveMark className="h-[18px] animate-pulse" />
        </span>
      </div>
      <div className="flex h-6 items-end gap-1" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className="w-1 rounded-full bg-cream/50"
            style={{
              height: `${8 + (bar % 3) * 6}px`,
              animation: `eq 1.1s ease-in-out ${bar * 90}ms infinite`,
            }}
          />
        ))}
      </div>
      <p className="eyebrow text-secondary">Tuning the room</p>
      <span className="sr-only">Loading Happychordz</span>
    </div>
  );
}
