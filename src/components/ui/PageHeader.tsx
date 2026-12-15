import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  accent = "#C4F36B",
  aside,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  accent?: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "relative flex flex-col gap-7 pb-7 sm:pb-9 lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="mb-3 flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          <span className="eyebrow text-secondary">{eyebrow}</span>
        </div>
        <h1 className="max-w-[820px] font-display text-[clamp(36px,5.2vw,62px)] font-bold leading-[0.94] tracking-tightest text-cream">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-[560px] text-[13.5px] leading-relaxed text-secondary sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </header>
  );
}
