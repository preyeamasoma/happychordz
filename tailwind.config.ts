import type { Config } from "tailwindcss";

/**
 * Happychordz — "Listening Room Press"
 *
 * The token names below are ROLES, inherited from the original build so the
 * existing component layer re-skins coherently instead of being rewritten:
 *
 *   ink    → the page canvas            (paper)
 *   cream  → the foreground on canvas   (espresso ink)
 *   lime   → pale highlighter fill      (ink text on top)
 *   coral  → heat / live / call to action
 *   violet → discovery / focus
 *
 * New work should prefer the literal names: paper, espresso, rose, clay,
 * leaf, lime. Both sets resolve to the same brand palette.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        /* Literal brand palette ------------------------------------ */
        paper: {
          DEFAULT: "#F4F0EB",
          50: "#FBF9F5",
          100: "#F4F0EB",
          200: "#EDE7DD",
          300: "#E3DACB",
          400: "#D6C8B3",
          500: "#C4B199",
        },
        espresso: {
          DEFAULT: "#241A1B",
          950: "#191112",
          900: "#241A1B",
          800: "#302223",
          700: "#3E2C2D",
          600: "#4E383A",
          500: "#62494A",
        },
        rose: "rgb(var(--hc-rose) / <alpha-value>)",
        clay: "rgb(var(--hc-clay) / <alpha-value>)",
        leaf: "rgb(var(--hc-leaf) / <alpha-value>)",
        lime: "#EDF7BD",

        /* Legacy role aliases --------------------------------------
         * These resolve through CSS variables so a dark surface can
         * invert the whole print palette with one class (`on-dark`):
         * cream becomes paper, ink becomes espresso, accents lift into
         * their light-on-dark versions. See globals.css. */
        ink: {
          DEFAULT: "rgb(var(--hc-ink) / <alpha-value>)",
          950: "rgb(var(--hc-ink-950) / <alpha-value>)",
          900: "rgb(var(--hc-ink-900) / <alpha-value>)",
          800: "rgb(var(--hc-ink-800) / <alpha-value>)",
          700: "rgb(var(--hc-ink-700) / <alpha-value>)",
          600: "rgb(var(--hc-ink-600) / <alpha-value>)",
          500: "rgb(var(--hc-ink-500) / <alpha-value>)",
        },
        cream: "rgb(var(--hc-cream) / <alpha-value>)",
        /* Two foreground roles for everything that used to be a faint
         * cream/paper/espresso alpha. `primary` is the full-strength
         * foreground, `secondary` the muted-but-legible support tone.
         * Both invert inside `on-dark` / `room-dark`. See globals.css. */
        primary: "rgb(var(--hc-primary) / <alpha-value>)",
        secondary: "rgb(var(--hc-secondary) / <alpha-value>)",
        coral: "rgb(var(--hc-coral) / <alpha-value>)",
        pink: "rgb(var(--hc-pink) / <alpha-value>)",
        violet: "rgb(var(--hc-violet) / <alpha-value>)",
        aqua: "rgb(var(--hc-aqua) / <alpha-value>)",
        gold: "rgb(var(--hc-gold) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-biorhyme)", "Georgia", "serif"],
        body: ["var(--font-biorhyme)", "Georgia", "serif"],
        display: ["var(--font-peralta)", "var(--font-biorhyme)", "Georgia", "serif"],
      },
      fontSize: {
        "2xs": ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.05em" }],
        folio: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.28em" }],
      },
      borderRadius: {
        card: "12px",
        panel: "16px",
        hero: "20px",
        ticket: "8px",
      },
      boxShadow: {
        soft: "0 1px 0 rgba(255,255,255,0.55) inset, 8px 8px 0 -2px rgba(36,26,27,0.14)",
        lift: "0 1px 0 rgba(255,255,255,0.6) inset, 12px 12px 0 -2px rgba(36,26,27,0.18)",
        sleeve:
          "0 1px 0 rgba(255,255,255,0.5) inset, 10px 10px 0 -1px rgba(36,26,27,0.16)",
        stamp: "3px 3px 0 0 rgba(36,26,27,0.22)",
        inner: "inset 0 0 0 1px rgba(36,26,27,0.10)",
        glowLime: "0 6px 0 -2px rgba(79,96,57,0.35)",
        glowCoral: "0 6px 0 -2px rgba(172,90,114,0.35)",
        press: "2px 2px 0 0 rgba(36,26,27,0.9)",
      },
      letterSpacing: {
        tightest: "-0.035em",
        label: "0.18em",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: "cubic-bezier(0.34, 1.4, 0.64, 1)",
        press: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "ink-in": {
          "0%": { clipPath: "inset(0 100% 0 0)", opacity: "0" },
          "100%": { clipPath: "inset(0 0 0 0)", opacity: "1" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.7" },
          "80%, 100%": { transform: "scale(2.1)", opacity: "0" },
        },
        eq: {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "tab-lift": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-2px)" },
        },
        "sheet-in": {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(0)" },
        },
        "panel-in": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(22px) scale(0.985)" },
          to: { opacity: "1", transform: "none" },
        },
        fade: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        "sheet-in": "sheet-in 0.32s cubic-bezier(0.22, 1, 0.36, 1) both",
        "panel-in": "panel-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both",
        rise: "rise 0.42s cubic-bezier(0.22, 1, 0.36, 1) both",
        fade: "fade 0.24s ease-out both",
        "ink-in": "ink-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
        "pulse-ring": "pulse-ring 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite",
        "spin-slow": "spin-slow 18s linear infinite",
        float: "float 7s ease-in-out infinite",
        marquee: "marquee 38s linear infinite",
        shimmer: "shimmer 2s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
