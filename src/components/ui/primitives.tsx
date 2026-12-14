import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

/* ---------------------------------------------------------------- */
/*  Brand mark — three stacked chord bars                            */
/* ---------------------------------------------------------------- */

export function WaveMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-end gap-[3px]", className)} aria-hidden="true">
      <span className="h-[0.5em] w-[2.5px] rounded-full bg-current opacity-60" />
      <span className="h-[1em] w-[2.5px] rounded-full bg-current" />
      <span className="h-[0.34em] w-[2.5px] rounded-full bg-current opacity-40" />
    </span>
  );
}

/* ---------------------------------------------------------------- */
/*  Buttons — ink stamps, not glossy pills                           */
/* ---------------------------------------------------------------- */

type ButtonVariant = "primary" | "cream" | "outline" | "outlineLight" | "ghost" | "dark" | "accent";
type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-espresso text-paper border border-espresso shadow-press hover:bg-espresso-800",
  cream:
    "bg-paper text-espresso border border-espresso/25 shadow-stamp hover:border-espresso/50",
  outline:
    "border border-espresso/30 text-espresso hover:border-espresso/60 hover:bg-espresso/[0.04]",
  outlineLight:
    "border border-paper/40 text-paper hover:border-paper/70 hover:bg-paper/10",
  ghost: "text-espresso/65 hover:text-espresso hover:bg-espresso/[0.05]",
  dark: "bg-espresso text-paper border border-espresso/80 hover:bg-espresso-800",
  accent: "bg-rose text-paper border border-rose shadow-stamp hover:bg-rose/90",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[12.5px] gap-1.5",
  md: "h-10 px-4 text-[13.5px] gap-2",
  lg: "h-12 px-6 text-[15px] gap-2.5",
};

export const buttonStyles = ({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) =>
  cn(
    "press inline-flex select-none items-center justify-center rounded-[7px] font-bold tracking-[-0.005em] disabled:pointer-events-none disabled:opacity-40",
    variants[variant],
    sizes[size],
    className,
  );

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: ReactNode;
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button className={buttonStyles({ variant, size, className })} {...props} />;
}

type IconButtonProps = ComponentProps<"button"> & {
  label: string;
  active?: boolean;
  size?: "sm" | "md" | "lg";
};

export function IconButton({
  label,
  active = false,
  size = "md",
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "press inline-flex items-center justify-center rounded-[6px]",
        size === "sm" && "h-8 w-8",
        size === "md" && "h-10 w-10",
        size === "lg" && "h-12 w-12",
        active
          ? "bg-lime text-espresso shadow-stamp"
          : "text-espresso/55 hover:bg-espresso/[0.06] hover:text-espresso",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------- */
/*  Chips, badges, stamps                                            */
/* ---------------------------------------------------------------- */

export function Chip({
  children,
  active = false,
  className,
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      aria-pressed={active}
      className={cn(
        "press inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] border px-3 text-[12.5px] font-semibold",
        active
          ? "border-espresso bg-lime text-espresso shadow-stamp"
          : "border-espresso/15 bg-paper text-espresso/60 hover:border-espresso/40 hover:text-espresso",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "lime" | "coral" | "violet" | "aqua" | "gold";
  className?: string;
}) {
  const tones = {
    neutral: "border-cream/15 bg-cream/[0.05] text-cream/60",
    lime: "border-leaf/30 bg-lime text-leaf",
    coral: "border-rose/40 bg-rose/10 text-coral",
    violet: "border-clay/35 bg-clay/10 text-clay",
    aqua: "border-leaf/30 bg-leaf/10 text-leaf",
    gold: "border-gold/35 bg-gold/10 text-gold",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-0.5 text-[9.5px] font-extrabold uppercase leading-none tracking-[0.14em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Stamp({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn("stamp", className)}>{children}</span>;
}

/* ---------------------------------------------------------------- */
/*  Live equalizer                                                   */
/* ---------------------------------------------------------------- */

export function Equalizer({ paused = false, className }: { paused?: boolean; className?: string }) {
  return (
    <span className={cn("eq", paused && "is-paused", className)} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

/* ---------------------------------------------------------------- */
/*  Avatar (initials, no broken images)                              */
/* ---------------------------------------------------------------- */

export function Avatar({
  name,
  className,
  tone = "#92745B",
}: {
  name: string;
  className?: string;
  tone?: string;
}) {
  const letters = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full border border-espresso/25 font-sans text-[10px] font-extrabold text-espresso",
        className,
      )}
      style={{ background: `linear-gradient(140deg, ${tone}, #F4F0EB)` }}
      aria-hidden="true"
    >
      {letters}
    </span>
  );
}

/* ---------------------------------------------------------------- */
/*  Keyboard hint                                                    */
/* ---------------------------------------------------------------- */

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[3px] border border-espresso/20 bg-espresso/[0.04] px-1.5 font-sans text-[10px] font-bold text-espresso/50">
      {children}
    </kbd>
  );
}

/* ---------------------------------------------------------------- */
/*  Printed rule label — "01 — SECTION"                              */
/* ---------------------------------------------------------------- */

export function RuleLabel({
  index,
  children,
  className,
}: {
  index?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {index ? <span className="folio text-[11px] text-clay">{index}</span> : null}
      <span className="h-px flex-1 bg-espresso/15" aria-hidden="true" />
      <span className="eyebrow text-espresso/45">{children}</span>
    </div>
  );
}
