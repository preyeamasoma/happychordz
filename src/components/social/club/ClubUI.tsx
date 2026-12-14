import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Shared VibeRooms furniture                                         */
/* ------------------------------------------------------------------ */

export function Ticket({
  children,
  tone = "paper",
  className,
}: {
  children: ReactNode;
  tone?: "paper" | "espresso" | "lime" | "rose" | "clay";
  className?: string;
}) {
  const tones = {
    paper: "bg-paper-50 text-espresso border-espresso/20",
    espresso: "on-dark bg-espresso text-paper border-paper/20",
    lime: "bg-lime text-espresso border-espresso/30",
    rose: "on-dark bg-rose text-paper border-rose/40",
    clay: "on-dark bg-clay text-paper border-clay/40",
  };
  return (
    <div className={cn("ticket relative border", tones[tone], className)}>
      {children}
    </div>
  );
}

export function ClubSection({
  index,
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
          {index ? <span className="folio text-[11px] text-rose">{index}</span> : null}
          <span className="h-px w-6 bg-espresso/25" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="mt-1.5 text-[24px] font-extrabold leading-tight tracking-[-0.03em] text-espresso sm:text-[30px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-1.5 max-w-[560px] text-[12px] leading-relaxed text-espresso/55">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function CompatibilityDial({
  score,
  size = 92,
  label = "VibeMatch",
  tone = "espresso",
  className,
}: {
  score: number;
  size?: number;
  label?: string;
  tone?: "espresso" | "light";
  className?: string;
}) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const onDark = tone === "light";
  return (
    <div className={cn("relative inline-flex shrink-0 items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          className={onDark ? "text-paper/20" : "text-espresso/15"}
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * circumference} ${circumference}`}
          className={onDark ? "text-lime" : "text-rose"}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("folio text-[clamp(17px,3vw,23px)] leading-none", onDark ? "text-paper" : "text-espresso")}>
          {clamped}%
        </span>
        <span
          className={cn(
            "mt-0.5 text-[6.5px] font-extrabold uppercase tracking-[0.14em]",
            onDark ? "text-paper/60" : "text-espresso/40",
          )}
        >
          {label}
        </span>
      </span>
    </div>
  );
}

export function XpMeter({
  value,
  className,
  tone = "espresso",
}: {
  value: number;
  className?: string;
  tone?: "espresso" | "light";
}) {
  const segments = 14;
  const lit = Math.round(Math.max(0, Math.min(1, value)) * segments);
  return (
    <div className={cn("flex items-end gap-[3px]", className)} aria-hidden="true">
      {Array.from({ length: segments }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "h-3.5 w-full rounded-[1px] transition-colors",
            index < lit
              ? tone === "light"
                ? "bg-lime"
                : "bg-rose"
              : tone === "light"
                ? "bg-paper/20"
                : "bg-espresso/20",
            index % 4 === 3 && "h-5",
          )}
        />
      ))}
    </div>
  );
}

export function ClubStat({
  label,
  value,
  note,
  className,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  className?: string;
}) {
  return (
    <div className={cn("border border-espresso/15 bg-paper-50 px-3 py-2.5", className)}>
      <p className="text-[7.5px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">{label}</p>
      <p className="folio mt-1 text-[21px] leading-none text-espresso">{value}</p>
      {note ? <p className="mt-1 text-[8px] text-espresso/40">{note}</p> : null}
    </div>
  );
}

export function PersonBadge({
  name,
  tone,
  online,
  size = "h-9 w-9",
  className,
}: {
  name: string;
  tone: string;
  online?: boolean;
  size?: string;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <Avatar name={name} tone={tone} className={cn(size, "border-2 border-paper-50 text-[10px]")} />
      {online ? (
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-paper-50 bg-leaf" aria-label="Online" />
      ) : null}
    </span>
  );
}

export function TicketDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)} aria-hidden="true">
      <span className="h-1.5 w-1.5 rounded-full bg-espresso/25" />
      <span className="h-px flex-1 border-t border-dashed border-espresso/25" />
      <span className="h-1.5 w-1.5 rounded-full bg-espresso/25" />
    </div>
  );
}

export function ScoreBar({ value, tone = "rose" }: { value: number; tone?: "rose" | "leaf" | "clay" }) {
  const tones = { rose: "bg-rose", leaf: "bg-leaf", clay: "bg-clay" };
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-espresso/12" aria-hidden="true">
      <span className={cn("block h-full rounded-full", tones[tone])} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </span>
  );
}
