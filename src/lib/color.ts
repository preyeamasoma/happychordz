/** Small colour utilities used by the generative sleeve system. */

const clamp = (value: number, min = 0, max = 255) =>
  Math.min(max, Math.max(min, value));

const parse = (hex: string) => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

/** Mix a hex colour toward black (negative) or white (positive). */
export const shade = (hex: string, amount: number) => {
  const { r, g, b } = parse(hex);
  const target = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  const mix = (channel: number) => clamp(Math.round(channel + (target - channel) * p));
  return `#${[mix(r), mix(g), mix(b)]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`;
};

export const withAlpha = (hex: string, alpha: number) => {
  const { r, g, b } = parse(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/** Perceived brightness of a hex colour, 0 (black) → 1 (white). */
export const luminance = (hex: string) => {
  const { r, g, b } = parse(hex);
  const channel = (value: number) => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};

/** True when a colour is light enough to take dark type on top. */
export const isLight = (hex: string) => luminance(hex) > 0.34;

export const hashString = (input: string) => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** Deterministic pseudo-random value — safe for server and client render. */
export const noiseAt = (seed: string, index: number) => {
  let hash = hashString(`${seed}:${index}`) || 1;
  hash ^= hash << 13;
  hash ^= hash >>> 17;
  hash ^= hash << 5;
  hash >>>= 0;
  return hash / 4294967296;
};

/** Deterministic pseudo-random sequence from a string seed. */
export const seeded = (seed: string) => {
  let state = hashString(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
};

export const initials = (name: string) =>
  name
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
