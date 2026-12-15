import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  actionLabel = "See all",
  accent = "#C4F36B",
  className,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  actionLabel?: string;
  accent?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("mb-6 flex items-end justify-between gap-6", className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <div className="mb-2.5 flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            />
            <span className="eyebrow text-secondary">{eyebrow}</span>
          </div>
        ) : null}
        <h2 className="font-display text-[22px] font-semibold leading-tight tracking-[-0.035em] text-cream sm:text-[26px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-secondary">{description}</p>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {children}
        {href ? (
          <Link
            href={href}
            className="group hidden items-center gap-1.5 rounded-full border border-transparent px-2 py-1.5 text-xs font-medium text-secondary transition-colors hover:text-cream sm:inline-flex"
          >
            {actionLabel}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
