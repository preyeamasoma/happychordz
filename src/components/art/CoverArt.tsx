import { cn } from "@/lib/utils";
import { hashString, initials, isLight, noiseAt, shade, withAlpha } from "@/lib/color";
import type { Theme } from "@/lib/data";

type CoverArtProps = {
  theme: Theme;
  seed?: string;
  title?: string;
  className?: string;
  /** catalogue / brand microtype, opt-in for larger sleeves */
  meta?: boolean;
  catalogue?: string;
  portrait?: boolean;
};

/**
 * Happychordz sleeve system.
 * Eight motifs, tinted with each artist's palette, drawn deterministically so
 * the server and the browser always agree. No stock imagery, no broken links —
 * one coherent identity from a 40px thumbnail to a 600px hero.
 */
export function CoverArt({
  theme,
  seed = theme.motif,
  title = "",
  className,
  meta = false,
  catalogue,
  portrait = false,
}: CoverArtProps) {
  const key = `${seed}-${theme.base}-${theme.a}-${theme.b}`;
  const r = (index: number) => noiseAt(key, index);
  const uid = hashString(key).toString(36);
  // Sleeves never declared a tone, so the palette decides: light art takes
  // espresso initials, dark art takes paper ones.
  const toneLight = theme.tone ? theme.tone !== "dark" : isLight(theme.base);

  const gradientId = `g-${uid}`;
  const glowId = `glow-${uid}`;
  const softId = `soft-${uid}`;
  const tightId = `tight-${uid}`;
  const clipId = `clip-${uid}`;

  const shadows = shade(theme.base, -0.35);
  const lift = shade(theme.base, 0.14);

  return (
    <div
      className={cn("cover-art relative isolate h-full w-full overflow-hidden contain-paint", className)}
      style={{ containerType: "inline-size" }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(152deg, ${lift} 0%, ${theme.base} 46%, ${shadows} 100%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(90% 70% at ${18 + r(0) * 50}% ${r(1) * 20}%, ${withAlpha(
            theme.a,
            0.42,
          )} 0%, transparent 62%), radial-gradient(70% 60% at 100% 100%, ${withAlpha(
            theme.b,
            0.32,
          )} 0%, transparent 65%)`,
        }}
      />

      <svg
        viewBox="0 0 400 400"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.a} />
            <stop offset="100%" stopColor={theme.b} />
          </linearGradient>
          <radialGradient id={glowId}>
            <stop offset="0%" stopColor={theme.a} stopOpacity="0.95" />
            <stop offset="60%" stopColor={theme.a} stopOpacity="0.25" />
            <stop offset="100%" stopColor={theme.a} stopOpacity="0" />
          </radialGradient>
          <filter id={softId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <filter id={tightId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="400" height="400" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <Motif
            theme={theme}
            title={title}
            r={r}
            gradientId={gradientId}
            glowId={glowId}
            softId={softId}
            tightId={tightId}
          />
        </g>
      </svg>

      {portrait && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={cn(
              "font-display font-bold leading-none tracking-tightest",
              toneLight ? "text-espresso" : "text-paper",
            )}
            style={{
              fontSize: "30cqw",
              opacity: 0.94,
              textShadow: toneLight
                ? "0 1.5cqw 7cqw rgba(251,249,245,0.55)"
                : "0 1.5cqw 7cqw rgba(0,0,0,0.55)",
            }}
          >
            {initials(title || "Happychordz")}
          </span>
        </div>
      )}

      <div className="grain pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-overlay" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(115deg, rgba(255,249,240,0.10) 0%, transparent 28%, transparent 72%, rgba(0,0,0,0.22) 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-cream/[0.14]" />

      {meta && (
        <div className="cover-meta pointer-events-none absolute inset-x-0 bottom-0 hidden items-end justify-between px-[7cqw] pb-[6cqw]">
          <div className="flex flex-col gap-[1cqw]">
            <span
              className={cn(
                "font-display uppercase leading-none tracking-[0.2em]",
                toneLight ? "text-espresso/85" : "text-paper/90",
              )}
              style={{ fontSize: "max(12px, 3.4cqw)" }}
            >
              {catalogue ?? "HC"}
            </span>
            <span
              className={cn(
                "font-sans leading-none",
                toneLight ? "text-espresso/70" : "text-paper/75",
              )}
              style={{ fontSize: "max(12px, 2.8cqw)" }}
            >
              Happychordz · 33⅓
            </span>
          </div>
          <div className="flex items-end gap-[1.2cqw]" aria-hidden="true">
            <span
              className="rounded-full bg-cream"
              style={{ width: "1.6cqw", height: "5cqw", opacity: 0.75 }}
            />
            <span
              className="rounded-full"
              style={{
                width: "1.6cqw",
                height: "8cqw",
                backgroundColor: theme.a,
                opacity: 0.95,
              }}
            />
            <span
              className="rounded-full bg-cream"
              style={{ width: "1.6cqw", height: "3.2cqw", opacity: 0.5 }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

type MotifProps = {
  theme: Theme;
  title: string;
  r: (index: number) => number;
  gradientId: string;
  glowId: string;
  softId: string;
  tightId: string;
};

function Motif({ theme, title, r, gradientId, glowId, softId, tightId }: MotifProps) {
  const { a, b, base } = theme;
  switch (theme.motif) {
    case "arc": {
      const horizon = 236 + r(2) * 40;
      return (
        <g>
          <circle cx="246" cy={horizon} r="142" fill={`url(#${gradientId})`} opacity="0.92" />
          <circle cx="246" cy={horizon} r="176" fill="none" stroke={withAlpha(a, 0.5)} strokeWidth="1.4" />
          <circle cx="246" cy={horizon} r="212" fill="none" stroke={withAlpha(a, 0.24)} strokeWidth="1" />
          {Array.from({ length: 9 }).map((_, i) => (
            <rect
              key={i}
              x="60"
              y={horizon - 6 + i * 17}
              width="290"
              height={2 + (i % 3)}
              fill={base}
              opacity={0.22 + i * 0.02}
            />
          ))}
          <rect x="60" y={horizon + 152} width="290" height="1" fill={withAlpha(b, 0.5)} />
          <circle cx="108" cy="112" r="26" fill={withAlpha(b, 0.9)} />
          <circle cx="108" cy="112" r="38" fill="none" stroke={withAlpha(b, 0.35)} strokeWidth="1" />
        </g>
      );
    }
    case "rings": {
      const count = 13;
      return (
        <g transform="rotate(-18 200 200)">
          {Array.from({ length: count }).map((_, i) => (
            <ellipse
              key={i}
              cx="204"
              cy="204"
              rx={26 + i * 20}
              ry={16 + i * 19}
              fill="none"
              stroke={withAlpha(i % 3 === 0 ? b : a, 0.1 + (count - i) * 0.045)}
              strokeWidth={i % 4 === 0 ? 2.4 : 1.1}
            />
          ))}
          <circle cx="204" cy="204" r="20" fill={withAlpha(b, 0.9)} />
          <circle cx="204" cy="204" r="52" fill={`url(#${glowId})`} opacity="0.55" />
        </g>
      );
    }
    case "grid": {
      const cells = 9;
      const step = 400 / cells;
      const size = 3.4;
      return (
        <g>
          <circle cx="318" cy="118" r="115" fill={withAlpha(b, 0.4)} filter={`url(#${softId})`} />
          {Array.from({ length: cells * cells }).map((_, i) => {
            const x = (i % cells) * step + step / 2;
            const y = Math.floor(i / cells) * step + step / 2;
            const value = r(100 + i);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={value > 0.86 ? size * 2.4 : size}
                fill={withAlpha(value > 0.5 ? a : b, 0.35 + value * 0.5)}
              />
            );
          })}
          <rect x="44" y="44" width="112" height="112" fill="none" stroke={withAlpha(a, 0.7)} strokeWidth="1.4" />
          <rect x="60" y="60" width="80" height="80" fill={withAlpha(a, 0.15)} />
        </g>
      );
    }
    case "waves": {
      return (
        <g>
          <circle cx="86" cy="86" r="96" fill={`url(#${glowId})`} opacity="0.5" />
          {Array.from({ length: 7 }).map((_, i) => {
            const y = 108 + i * 44;
            const amp = 26 + (i % 3) * 14;
            return (
              <path
                key={i}
                d={`M-20 ${y} C 70 ${y - amp}, 130 ${y + amp}, 210 ${y} S 340 ${y - amp}, 430 ${y}`}
                fill="none"
                stroke={withAlpha(i % 2 === 0 ? a : b, 0.28 + (6 - i) * 0.06)}
                strokeWidth={i % 3 === 0 ? 12 : 4}
                strokeLinecap="round"
              />
            );
          })}
          <rect x="0" y="322" width="400" height="78" fill={withAlpha(base, 0.55)} />
        </g>
      );
    }
    case "type": {
      const letters = initials(title) || "HC";
      const second = letters.length > 1 ? letters[1] : "C";
      return (
        <g transform="rotate(-9 200 200)">
          <text
            x="190"
            y="286"
            textAnchor="middle"
            fontFamily="var(--font-biorhyme), Georgia, serif"
            fontWeight="700"
            fontSize="250"
            letterSpacing="-18"
            fill={withAlpha(a, 0.9)}
          >
            {letters[0]}
          </text>
          <text
            x="300"
            y="350"
            textAnchor="middle"
            fontFamily="var(--font-biorhyme), Georgia, serif"
            fontWeight="700"
            fontSize="176"
            letterSpacing="-10"
            fill={withAlpha(b, 0.62)}
            style={{ mixBlendMode: "screen" }}
          >
            {second}
          </text>
          <rect x="0" y="188" width="400" height="2" fill={withAlpha(b, 0.5)} />
          <rect x="0" y="196" width="400" height="2" fill={withAlpha(base, 0.5)} />
        </g>
      );
    }
    case "orb": {
      return (
        <g>
          <circle cx="212" cy="198" r="168" fill={`url(#${glowId})`} filter={`url(#${softId})`} />
          <circle cx="212" cy="192" r="112" fill={`url(#${gradientId})`} />
          <circle cx="212" cy="192" r="138" fill="none" stroke={withAlpha(b, 0.45)} strokeWidth="1.2" />
          <ellipse
            cx="212"
            cy="316"
            rx="168"
            ry="34"
            fill="none"
            stroke={withAlpha(a, 0.5)}
            strokeWidth="1.6"
          />
          <circle cx="252" cy="152" r="30" fill="rgba(255,249,240,0.18)" filter={`url(#${tightId})`} />
          <circle cx="94" cy="300" r="8" fill={withAlpha(b, 0.9)} />
          <circle cx="318" cy="92" r="5" fill={withAlpha(b, 0.8)} />
        </g>
      );
    }
    case "bloom": {
      const petals = 6;
      const cx = 202;
      const cy = 198;
      const round = (value: number) => Math.round(value * 100) / 100;
      return (
        <g>
          <circle cx={cx} cy={cy} r="150" fill={`url(#${glowId})`} opacity="0.5" />
          <g style={{ mixBlendMode: "screen" }}>
            {Array.from({ length: petals }).map((_, i) => {
              const angle = (Math.PI * 2 * i) / petals + r(10 + i) * 0.3;
              const dist = 62;
              return (
                <circle
                  key={i}
                  cx={round(cx + Math.cos(angle) * dist)}
                  cy={round(cy + Math.sin(angle) * dist)}
                  r={60}
                  fill={withAlpha(i % 2 ? a : b, 0.55)}
                  filter={`url(#${tightId})`}
                  stroke={withAlpha(i % 2 ? b : a, 0.35)}
                  strokeWidth="0.8"
                />
              );
            })}
          </g>
          <circle cx={cx} cy={cy} r="34" fill={withAlpha(a, 0.95)} />
          <circle cx={cx} cy={cy} r="12" fill="#FFF9F0" opacity="0.9" />
          <circle cx={cx} cy={cy} r="106" fill="none" stroke={withAlpha(b, 0.3)} strokeWidth="1" />
        </g>
      );
    }
    case "stripes":
    default: {
      return (
        <g transform="rotate(-24 200 200)">
          {Array.from({ length: 9 }).map((_, i) => (
            <rect
              key={i}
              x={-160 + i * 92}
              y="-120"
              width={i % 3 === 0 ? 26 : 54}
              height="640"
              fill={withAlpha(i % 2 ? a : b, i % 2 ? 0.82 : 0.28)}
            />
          ))}
          <rect x="-160" y="252" width="640" height="6" fill="#FFF9F0" opacity="0.75" />
          <rect x="-160" y="266" width="640" height="2" fill={withAlpha(base, 0.8)} />
        </g>
      );
    }
  }
}

export function ArtistPortrait({
  theme,
  name,
  className,
}: {
  theme: Theme;
  name: string;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-full", className)}>
      <CoverArt theme={theme} title={name} seed={name} portrait />
    </div>
  );
}

export function Vinyl({
  theme,
  className,
}: {
  theme: Theme;
  className?: string;
}) {
  return (
    <div
      className={cn("relative aspect-square rounded-full", className)}
      style={{
        background: "radial-gradient(circle at 50% 50%, #2a2640 0 22%, #0c0a14 24% 100%)",
        boxShadow:
          "inset 0 0 0 1px rgba(255,249,240,0.08), 0 30px 60px -20px rgba(0,0,0,0.8)",
      }}
    >
      {[0.92, 0.78, 0.64, 0.5, 0.36].map((scale) => (
        <span
          key={scale}
          className="absolute rounded-full border border-cream/[0.06]"
          style={{ inset: `${(1 - scale) * 50}%` }}
        />
      ))}
      <span
        className="absolute inset-[34%] rounded-full"
        style={{
          background: `radial-gradient(circle at 35% 30%, ${theme.a}, ${shade(theme.a, -0.45)})`,
          boxShadow: "inset 0 0 0 1px rgba(255,249,240,0.18)",
        }}
      />
      <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink-950/80" />
      <span
        className="absolute inset-0 rounded-full opacity-30 mix-blend-screen"
        style={{
          background:
            "conic-gradient(from 210deg, transparent 0deg, rgba(255,249,240,0.22) 30deg, transparent 70deg, transparent 180deg, rgba(255,249,240,0.12) 220deg, transparent 280deg)",
        }}
      />
    </div>
  );
}
