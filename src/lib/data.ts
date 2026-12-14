/**
 * Happychordz — demo catalogue
 * ------------------------------------------------------------------
 * The shapes below intentionally mirror the Prisma models in
 * `prisma/schema.prisma`, so the UI can be switched from this local
 * demo catalogue to database queries in phase two without rewrites.
 */

export type Motif =
  | "orb"
  | "rings"
  | "grid"
  | "waves"
  | "type"
  | "arc"
  | "bloom"
  | "stripes";

export type Theme = {
  /** sleeve base colour */
  base: string;
  /** primary ink */
  a: string;
  /** secondary ink */
  b: string;
  motif: Motif;
  /** text tone sitting on top of the sleeve */
  tone?: "light" | "dark";
};

export type AudioKey =
  | "afterglow"
  | "velvet"
  | "bloom"
  | "honey"
  | "rain"
  | "concrete"
  | "grapefruit"
  | "paper"
  | "coconut"
  | "nightbus"
  | "satellite"
  | "bluehour";

/**
 * Original, locally generated instrumental beds (see scripts/generate-audio.mjs).
 * Every duration in the catalogue is derived from these files so the timers,
 * table durations and real audio can never disagree.
 *
 * `basePath` prefixes routes and `_next` assets but not hand-written public
 * URLs, so the audio files carry the deploy prefix themselves.
 */
const assetBase = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
const audioSrc = (file: string) => `${assetBase}/audio/${file}.mp3`;

export const AUDIO: Record<AudioKey, { src: string; duration: number }> = {
  afterglow: { src: audioSrc("lagos-afterglow"), duration: 214 },
  velvet: { src: audioSrc("velvet-static"), duration: 196 },
  bloom: { src: audioSrc("slow-bloom"), duration: 228 },
  honey: { src: audioSrc("honeywired"), duration: 203 },
  rain: { src: audioSrc("neon-rain"), duration: 241 },
  concrete: { src: audioSrc("concrete-choir"), duration: 187 },
  grapefruit: { src: audioSrc("grapefruit-sky"), duration: 219 },
  paper: { src: audioSrc("paper-moons"), duration: 193 },
  coconut: { src: audioSrc("coconut-radio"), duration: 205 },
  nightbus: { src: audioSrc("night-bus"), duration: 176 },
  satellite: { src: audioSrc("satellite-lover"), duration: 231 },
  bluehour: { src: audioSrc("blue-hour"), duration: 208 },
};

export type MoodId =
  | "golden"
  | "nightdrive"
  | "softfocus"
  | "maincharacter"
  | "sweat"
  | "rainy"
  | "reset"
  | "electric";

export type Artist = {
  id: string;
  name: string;
  handle: string;
  origin: string;
  tagline: string;
  bio: string;
  genres: string[];
  monthlyListeners: number;
  followers: number;
  theme: Theme;
  verified: boolean;
  accent: string;
};

export type Album = {
  id: string;
  title: string;
  artistId: string;
  year: number;
  kind: "Album" | "EP" | "Mixtape";
  theme: Theme;
  blurb: string;
  trackIds: string[];
  editorial?: string;
};

export type Track = {
  id: string;
  title: string;
  artistId: string;
  albumId: string;
  audioKey: AudioKey;
  durationSec: number;
  genre: string;
  moods: MoodId[];
  plays: number;
  year: number;
  explicit?: boolean;
  /** short editorial line used on detail pages */
  note?: string;
};

export type Playlist = {
  id: string;
  title: string;
  subtitle: string;
  curator: string;
  curatorId?: string;
  theme: Theme;
  trackIds: string[];
  saves: number;
  tag: string;
  mood?: MoodId;
};

export type RoomVisibility = "public" | "private";

export type Room = {
  id: string;
  name: string;
  hostId: string;
  theme: Theme;
  listeners: number;
  nowPlayingId: string;
  vibe: string;
  topic: string;
  /** Longer liner-note copy shown in the booth. */
  description: string;
  /** A room is "live" while the host clock is running. */
  isLive: boolean;
  visibility: RoomVisibility;
  /** Human-readable genre label (see `genres`). */
  genre: string;
  /** Ordered track ids the room is playing through. */
  queueIds: string[];
  /** ISO timestamp of when this broadcast began — drives the shared clock. */
  startedAt: string;
  /** Present for private rooms; required to request entry. */
  inviteCode?: string;
};

export type Mood = {
  id: MoodId;
  name: string;
  blurb: string;
  theme: Theme;
  accent: string;
  energy: "low" | "mid" | "high";
};

export type Genre = {
  slug: string;
  name: string;
  blurb: string;
  theme: Theme;
  count: number;
};

/* ------------------------------------------------------------------ */
/*  Artists                                                            */
/* ------------------------------------------------------------------ */

export const artists: Artist[] = [
  {
    id: "ayo",
    name: "Ayo Kéyé",
    handle: "ayokeye",
    origin: "Lagos, NG",
    tagline: "Afro-fusion, gold dust and night air.",
    bio: "Ayo Kéyé writes songs the way Lagos builds a skyline — layer by layer, in a hurry, and somehow always glowing. The singer, producer and guitarist folds highlife riffs into slow-burning electronic soul, then hands the whole thing to a room full of people at 2am.",
    genres: ["Afro-fusion", "Alté", "Soul"],
    monthlyListeners: 4_812_903,
    followers: 1_204_887,
    theme: { base: "#2A1526", a: "#FFC857", b: "#FF6B6B", motif: "arc" },
    verified: true,
    accent: "#FFC857",
  },
  {
    id: "luna",
    name: "Maren Sol",
    handle: "marensol",
    origin: "Oslo, NO",
    tagline: "Dream pop for people who stay up too late.",
    bio: "Maren Sol makes music that feels like walking home at 4am with the streetlights still on. Reverb-soaked guitars, a whisper of synth and lyrics that arrive half-remembered.",
    genres: ["Dream Pop", "Shoegaze", "Indie"],
    monthlyListeners: 2_143_770,
    followers: 612_004,
    theme: { base: "#111B2F", a: "#8B7CFF", b: "#35D6C5", motif: "rings" },
    verified: true,
    accent: "#8B7CFF",
  },
  {
    id: "ekla",
    name: "EKLA",
    handle: "ekla",
    origin: "Accra, GH",
    tagline: "Alté radio from a coconut grove.",
    bio: "EKLA is the solo project of producer Naa Mensah, a Ghanaian artist shaping a sunlit, off-kilter version of alté. Steel drums, palm-wine guitar and a drum machine that never quite behaves.",
    genres: ["Alté", "Afro-electronica", "Highlife"],
    monthlyListeners: 1_902_441,
    followers: 501_882,
    theme: { base: "#0F2A24", a: "#C4F36B", b: "#35D6C5", motif: "waves" },
    verified: true,
    accent: "#C4F36B",
  },
  {
    id: "kito",
    name: "Kito & The Static",
    handle: "kitoandthestatic",
    origin: "London, UK",
    tagline: "Four chords, one broken amp, no apologies.",
    bio: "A South London four-piece who treat distortion like a rhythm section. Kito & The Static's songs are short, bright and slightly furious — the sound of a basement show you wish you'd been at.",
    genres: ["Indie Electronic", "Post-punk", "Alt"],
    monthlyListeners: 1_498_220,
    followers: 402_119,
    theme: { base: "#1B1232", a: "#FF6B9D", b: "#8B7CFF", motif: "type" },
    verified: true,
    accent: "#FF6B9D",
  },
  {
    id: "nia",
    name: "Nia Bloom",
    handle: "niabloom",
    origin: "Brooklyn, US",
    tagline: "Neo-soul with the lights left on.",
    bio: "Nia Bloom's voice sits somewhere between a conversation and a sermon. Her records are warm, unhurried and full of small details — a page turning, a room humming, a heart deciding.",
    genres: ["Neo-Soul", "R&B", "Jazz"],
    monthlyListeners: 3_240_118,
    followers: 890_440,
    theme: { base: "#33161F", a: "#FF6B9D", b: "#FFC857", motif: "bloom" },
    verified: true,
    accent: "#FF6B9D",
  },
  {
    id: "sable",
    name: "Sable Ray",
    handle: "sableray",
    origin: "Cape Town, ZA",
    tagline: "Ambient R&B for the long way home.",
    bio: "Sable Ray makes patient, ocean-coloured R&B. Every song sounds recorded in one take, at dusk, with the windows down and the sea somewhere in the mix.",
    genres: ["Ambient R&B", "Soul", "Downtempo"],
    monthlyListeners: 987_340,
    followers: 241_008,
    theme: { base: "#0F2033", a: "#35D6C5", b: "#C4F36B", motif: "grid" },
    verified: true,
    accent: "#35D6C5",
  },
  {
    id: "ovur",
    name: "OVUR",
    handle: "ovur",
    origin: "Nairobi, KE",
    tagline: "Underground pressure, moving east.",
    bio: "OVUR is a Nairobi DJ and producer building heavy, hypnotic club music from field recordings and broken machines. The name started as a bootleg series; now it's a movement.",
    genres: ["Underground Techno", "Club", "Experimental"],
    monthlyListeners: 412_770,
    followers: 98_224,
    theme: { base: "#14121C", a: "#C4F36B", b: "#FFF9F0", motif: "stripes" },
    verified: false,
    accent: "#C4F36B",
  },
  {
    id: "mara",
    name: "Mara Vell",
    handle: "maravell",
    origin: "Mexico City, MX",
    tagline: "Neon bolero from the back of a taxi.",
    bio: "Mara Vell writes love songs for traffic jams. Bolero guitars, humid synths and a voice that always sounds like it's smiling at a private joke.",
    genres: ["Latin Alt", "Bolero", "Synth-pop"],
    monthlyListeners: 1_720_011,
    followers: 388_902,
    theme: { base: "#2B1A10", a: "#FF6B6B", b: "#FFC857", motif: "orb" },
    verified: true,
    accent: "#FF6B6B",
  },
  {
    id: "zaire",
    name: "Zaire June",
    handle: "zairejune",
    origin: "Toronto, CA",
    tagline: "Hyperpop with a soft centre.",
    bio: "Zaire June's songs are over in two minutes and stay with you for two weeks. Maximal, glittering, unexpectedly tender.",
    genres: ["Hyperpop", "Alt-pop", "Electronic"],
    monthlyListeners: 2_890_334,
    followers: 1_040_220,
    theme: { base: "#1C1430", a: "#8B7CFF", b: "#FF6B9D", motif: "waves" },
    verified: true,
    accent: "#8B7CFF",
  },
  {
    id: "halo",
    name: "Halo Jane",
    handle: "halojane",
    origin: "Seoul, KR",
    tagline: "Alt-pop in widescreen.",
    bio: "Halo Jane makes cinematic pop about leaving places. Big drums, bigger choruses, and a knack for the exact moment a song should fall apart.",
    genres: ["Alt-pop", "Indie", "Electronic"],
    monthlyListeners: 3_604_882,
    followers: 1_302_551,
    theme: { base: "#0E2622", a: "#35D6C5", b: "#8B7CFF", motif: "rings" },
    verified: true,
    accent: "#35D6C5",
  },
  {
    id: "ryn",
    name: "Ryn Cassia",
    handle: "ryncassia",
    origin: "Lisbon, PT",
    tagline: "Jazz-hop for empty trams.",
    bio: "Ryn Cassia samples broken pianos, tram bells and his own humming. The result is jazz-hop with salt in the air and no interest in hurrying.",
    genres: ["Jazz-Hop", "Lo-fi", "Downtempo"],
    monthlyListeners: 744_190,
    followers: 184_330,
    theme: { base: "#201A12", a: "#FFC857", b: "#C4F36B", motif: "grid" },
    verified: false,
    accent: "#FFC857",
  },
  {
    id: "tunde",
    name: "Tunde Grey",
    handle: "tundegrey",
    origin: "Ibadan, NG",
    tagline: "Highlife revival, widescreen edition.",
    bio: "Tunde Grey grew up on his father's highlife records and learned to make them louder. Horn sections, talking drums, and hooks built for stadiums.",
    genres: ["Highlife", "Afro-fusion", "Soul"],
    monthlyListeners: 1_288_006,
    followers: 310_772,
    theme: { base: "#1A2412", a: "#C4F36B", b: "#FFC857", motif: "bloom" },
    verified: true,
    accent: "#C4F36B",
  },
];

/* ------------------------------------------------------------------ */
/*  Albums                                                             */
/* ------------------------------------------------------------------ */

export const albums: Album[] = [
  {
    id: "lagos-afterglow",
    title: "Lagos Afterglow",
    artistId: "ayo",
    year: 2026,
    kind: "EP",
    theme: { base: "#2A1526", a: "#FFC857", b: "#FF6B6B", motif: "arc" },
    blurb:
      "Six songs recorded between sunset and sunrise, somewhere off Awolowo Road.",
    trackIds: [
      "afterglow-1",
      "afterglow-2",
      "afterglow-3",
      "afterglow-4",
      "afterglow-5",
    ],
    editorial: "The record that made afro-fusion feel like the future again.",
  },
  {
    id: "slow-bloom",
    title: "Slow Bloom",
    artistId: "luna",
    year: 2026,
    kind: "Album",
    theme: { base: "#111B2F", a: "#8B7CFF", b: "#35D6C5", motif: "rings" },
    blurb: "Eleven songs about waiting for something that already arrived.",
    trackIds: ["bloom-1", "bloom-2", "bloom-3"],
    editorial: "Headphones mandatory. Company optional.",
  },
  {
    id: "coconut-radio",
    title: "Coconut Radio",
    artistId: "ekla",
    year: 2025,
    kind: "Album",
    theme: { base: "#0F2A24", a: "#C4F36B", b: "#35D6C5", motif: "waves" },
    blurb: "A sun-bleached broadcast from a grove just outside Accra.",
    trackIds: ["coconut-1", "coconut-2", "coconut-3"],
    editorial: "Alté's warmest, weirdest hour.",
  },
  {
    id: "velvet-static",
    title: "Velvet Static",
    artistId: "kito",
    year: 2026,
    kind: "EP",
    theme: { base: "#1B1232", a: "#FF6B9D", b: "#8B7CFF", motif: "type" },
    blurb: "Four songs, one broken amp, zero apologies.",
    trackIds: ["velvet-1", "velvet-2", "velvet-3"],
  },
  {
    id: "honeywired",
    title: "Honeywired",
    artistId: "nia",
    year: 2025,
    kind: "Album",
    theme: { base: "#33161F", a: "#FF6B9D", b: "#FFC857", motif: "bloom" },
    blurb: "Neo-soul with the lights left on and the door unlocked.",
    trackIds: ["honey-1", "honey-2", "honey-3"],
    editorial: "A slow-burn classic for late kitchens.",
  },
  {
    id: "blue-hour-drive",
    title: "Blue Hour Drive",
    artistId: "sable",
    year: 2026,
    kind: "EP",
    theme: { base: "#0F2033", a: "#35D6C5", b: "#C4F36B", motif: "grid" },
    blurb: "Ambient R&B for the long way home.",
    trackIds: ["bluehour-1", "bluehour-2", "bluehour-3"],
  },
  {
    id: "concrete-choir",
    title: "Concrete Choir",
    artistId: "ovur",
    year: 2026,
    kind: "Mixtape",
    theme: { base: "#14121C", a: "#C4F36B", b: "#FFF9F0", motif: "stripes" },
    blurb: "Nairobi club pressure, recorded to a single battered laptop.",
    trackIds: ["concrete-1", "concrete-2", "concrete-3"],
    editorial: "Underground Radar pick of the month.",
  },
  {
    id: "neon-rain",
    title: "Neon Rain",
    artistId: "mara",
    year: 2025,
    kind: "Album",
    theme: { base: "#2B1A10", a: "#FF6B6B", b: "#FFC857", motif: "orb" },
    blurb: "Boleros for traffic jams and other slow disasters.",
    trackIds: ["rain-1", "rain-2", "rain-3"],
  },
  {
    id: "grapefruit-sky",
    title: "Grapefruit Sky",
    artistId: "zaire",
    year: 2026,
    kind: "EP",
    theme: { base: "#1C1430", a: "#8B7CFF", b: "#FF6B9D", motif: "waves" },
    blurb: "Two-minute songs that stay for two weeks.",
    trackIds: ["grapefruit-1", "grapefruit-2", "grapefruit-3"],
  },
  {
    id: "paper-moons",
    title: "Paper Moons",
    artistId: "halo",
    year: 2026,
    kind: "Album",
    theme: { base: "#0E2622", a: "#35D6C5", b: "#8B7CFF", motif: "rings" },
    blurb: "Cinematic alt-pop about leaving places on purpose.",
    trackIds: ["paper-1", "paper-2", "paper-3"],
    editorial: "The most widescreen record of the year.",
  },
  {
    id: "night-bus",
    title: "Night Bus",
    artistId: "ryn",
    year: 2024,
    kind: "Album",
    theme: { base: "#201A12", a: "#FFC857", b: "#C4F36B", motif: "grid" },
    blurb: "Jazz-hop for empty trams and full heads.",
    trackIds: ["nightbus-1", "nightbus-2", "nightbus-3"],
  },
  {
    id: "satellite-lover",
    title: "Satellite Lover",
    artistId: "tunde",
    year: 2026,
    kind: "Album",
    theme: { base: "#1A2412", a: "#C4F36B", b: "#FFC857", motif: "bloom" },
    blurb: "Highlife horns, stadium hooks, one very long-distance call.",
    trackIds: ["satellite-1", "satellite-2", "satellite-3"],
    editorial: "Ayo Kéyé guests on the title track.",
  },
];

/* ------------------------------------------------------------------ */
/*  Tracks                                                             */
/* ------------------------------------------------------------------ */

type TrackSeed = Omit<Track, "durationSec">;

const rawTracks: TrackSeed[] = [
  // Lagos Afterglow — Ayo Kéyé
  {
    id: "afterglow-1",
    title: "Lagos Afterglow",
    artistId: "ayo",
    albumId: "lagos-afterglow",
    audioKey: "afterglow",
    genre: "Afro-fusion",
    moods: ["golden", "nightdrive", "maincharacter"],
    plays: 18_402_113,
    year: 2026,
    note: "The title track, recorded in one take as the power came back on.",
  },
  {
    id: "afterglow-2",
    title: "Third Mainland",
    artistId: "ayo",
    albumId: "lagos-afterglow",
    audioKey: "honey",
    genre: "Afro-fusion",
    moods: ["nightdrive", "softfocus"],
    plays: 7_218_004,
    year: 2026,
  },
  {
    id: "afterglow-3",
    title: "Gold Teeth",
    artistId: "ayo",
    albumId: "lagos-afterglow",
    audioKey: "coconut",
    genre: "Alté",
    moods: ["golden", "sweat"],
    plays: 5_882_118,
    year: 2026,
  },
  {
    id: "afterglow-4",
    title: "Softly, Softly",
    artistId: "ayo",
    albumId: "lagos-afterglow",
    audioKey: "bluehour",
    genre: "Soul",
    moods: ["softfocus", "reset"],
    plays: 3_401_887,
    year: 2026,
  },
  {
    id: "afterglow-5",
    title: "Harmattan",
    artistId: "ayo",
    albumId: "lagos-afterglow",
    audioKey: "satellite",
    genre: "Afro-fusion",
    moods: ["rainy", "maincharacter"],
    plays: 2_990_551,
    year: 2026,
  },
  // Slow Bloom — Maren Sol
  {
    id: "bloom-1",
    title: "Slow Bloom",
    artistId: "luna",
    albumId: "slow-bloom",
    audioKey: "bloom",
    genre: "Dream Pop",
    moods: ["softfocus", "rainy"],
    plays: 9_118_220,
    year: 2026,
    note: "Written in a borrowed cabin with one working heater.",
  },
  {
    id: "bloom-2",
    title: "Headlights, Then Nothing",
    artistId: "luna",
    albumId: "slow-bloom",
    audioKey: "bluehour",
    genre: "Dream Pop",
    moods: ["nightdrive", "rainy"],
    plays: 4_770_931,
    year: 2026,
  },
  {
    id: "bloom-3",
    title: "Orchid Hours",
    artistId: "luna",
    albumId: "slow-bloom",
    audioKey: "paper",
    genre: "Shoegaze",
    moods: ["softfocus", "reset"],
    plays: 2_208_774,
    year: 2026,
  },
  // Coconut Radio — EKLA
  {
    id: "coconut-1",
    title: "Coconut Radio",
    artistId: "ekla",
    albumId: "coconut-radio",
    audioKey: "coconut",
    genre: "Alté",
    moods: ["golden", "maincharacter"],
    plays: 8_004_551,
    year: 2025,
  },
  {
    id: "coconut-2",
    title: "Palm Wine Sunday",
    artistId: "ekla",
    albumId: "coconut-radio",
    audioKey: "honey",
    genre: "Highlife",
    moods: ["golden", "reset"],
    plays: 3_887_112,
    year: 2025,
  },
  {
    id: "coconut-3",
    title: "Kelewele",
    artistId: "ekla",
    albumId: "coconut-radio",
    audioKey: "grapefruit",
    genre: "Afro-electronica",
    moods: ["sweat", "maincharacter"],
    plays: 2_401_098,
    year: 2025,
  },
  // Velvet Static — Kito & The Static
  {
    id: "velvet-1",
    title: "Velvet Static",
    artistId: "kito",
    albumId: "velvet-static",
    audioKey: "velvet",
    genre: "Indie Electronic",
    moods: ["electric", "maincharacter"],
    plays: 6_702_441,
    year: 2026,
  },
  {
    id: "velvet-2",
    title: "Cheap Guitar",
    artistId: "kito",
    albumId: "velvet-static",
    audioKey: "grapefruit",
    genre: "Post-punk",
    moods: ["electric", "sweat"],
    plays: 3_118_907,
    year: 2026,
  },
  {
    id: "velvet-3",
    title: "Bend the Light",
    artistId: "kito",
    albumId: "velvet-static",
    audioKey: "nightbus",
    genre: "Alt",
    moods: ["nightdrive", "electric"],
    plays: 1_884_552,
    year: 2026,
  },
  // Honeywired — Nia Bloom
  {
    id: "honey-1",
    title: "Honeywired",
    artistId: "nia",
    albumId: "honeywired",
    audioKey: "honey",
    genre: "Neo-Soul",
    moods: ["softfocus", "maincharacter"],
    plays: 12_884_009,
    year: 2025,
    note: "Recorded live with a nine-piece band in one Brooklyn afternoon.",
  },
  {
    id: "honey-2",
    title: "Kitchen Light",
    artistId: "nia",
    albumId: "honeywired",
    audioKey: "bluehour",
    genre: "R&B",
    moods: ["softfocus", "reset"],
    plays: 6_228_440,
    year: 2025,
  },
  {
    id: "honey-3",
    title: "Say It Twice",
    artistId: "nia",
    albumId: "honeywired",
    audioKey: "bloom",
    genre: "Neo-Soul",
    moods: ["maincharacter", "rainy"],
    plays: 4_001_228,
    year: 2025,
  },
  // Blue Hour Drive — Sable Ray
  {
    id: "bluehour-1",
    title: "Blue Hour Drive",
    artistId: "sable",
    albumId: "blue-hour-drive",
    audioKey: "bluehour",
    genre: "Ambient R&B",
    moods: ["nightdrive", "softfocus"],
    plays: 5_440_221,
    year: 2026,
    note: "Field recordings from Chapman's Peak, kept in the mix on purpose.",
  },
  {
    id: "bluehour-2",
    title: "Salt on the Window",
    artistId: "sable",
    albumId: "blue-hour-drive",
    audioKey: "rain",
    genre: "Downtempo",
    moods: ["rainy", "reset"],
    plays: 2_118_664,
    year: 2026,
  },
  {
    id: "bluehour-3",
    title: "Nothing Hurries Here",
    artistId: "sable",
    albumId: "blue-hour-drive",
    audioKey: "paper",
    genre: "Soul",
    moods: ["reset", "softfocus"],
    plays: 1_440_880,
    year: 2026,
  },
  // Concrete Choir — OVUR
  {
    id: "concrete-1",
    title: "Concrete Choir",
    artistId: "ovur",
    albumId: "concrete-choir",
    audioKey: "concrete",
    genre: "Underground Techno",
    moods: ["sweat", "electric"],
    plays: 1_208_664,
    year: 2026,
    note: "Built from a recording of a matatu horn and a broken fan.",
  },
  {
    id: "concrete-2",
    title: "Matatu at 3AM",
    artistId: "ovur",
    albumId: "concrete-choir",
    audioKey: "nightbus",
    genre: "Club",
    moods: ["electric", "nightdrive"],
    plays: 702_118,
    year: 2026,
  },
  {
    id: "concrete-3",
    title: "Pressure System",
    artistId: "ovur",
    albumId: "concrete-choir",
    audioKey: "rain",
    genre: "Experimental",
    moods: ["sweat", "nightdrive"],
    plays: 400_229,
    year: 2026,
  },
  // Neon Rain — Mara Vell
  {
    id: "rain-1",
    title: "Neon Rain",
    artistId: "mara",
    albumId: "neon-rain",
    audioKey: "rain",
    genre: "Latin Alt",
    moods: ["nightdrive", "maincharacter"],
    plays: 7_812_559,
    year: 2025,
  },
  {
    id: "rain-2",
    title: "Taxi Confession",
    artistId: "mara",
    albumId: "neon-rain",
    audioKey: "honey",
    genre: "Bolero",
    moods: ["softfocus", "rainy"],
    plays: 3_448_120,
    year: 2025,
  },
  {
    id: "rain-3",
    title: "Mango Season",
    artistId: "mara",
    albumId: "neon-rain",
    audioKey: "coconut",
    genre: "Synth-pop",
    moods: ["golden", "sweat"],
    plays: 2_009_883,
    year: 2025,
  },
  // Grapefruit Sky — Zaire June
  {
    id: "grapefruit-1",
    title: "Grapefruit Sky",
    artistId: "zaire",
    albumId: "grapefruit-sky",
    audioKey: "grapefruit",
    genre: "Hyperpop",
    moods: ["electric", "maincharacter"],
    plays: 9_442_118,
    year: 2026,
  },
  {
    id: "grapefruit-2",
    title: "Overexposed",
    artistId: "zaire",
    albumId: "grapefruit-sky",
    audioKey: "velvet",
    genre: "Alt-pop",
    moods: ["electric", "sweat"],
    plays: 4_118_773,
    year: 2026,
  },
  {
    id: "grapefruit-3",
    title: "Fruit Fly",
    artistId: "zaire",
    albumId: "grapefruit-sky",
    audioKey: "coconut",
    genre: "Electronic",
    moods: ["maincharacter", "sweat"],
    plays: 1_882_004,
    year: 2026,
  },
  // Paper Moons — Halo Jane
  {
    id: "paper-1",
    title: "Paper Moons",
    artistId: "halo",
    albumId: "paper-moons",
    audioKey: "paper",
    genre: "Alt-pop",
    moods: ["maincharacter", "softfocus"],
    plays: 14_220_558,
    year: 2026,
    note: "The chorus was written in an airport, then rewritten in the air.",
  },
  {
    id: "paper-2",
    title: "Departure Lounge",
    artistId: "halo",
    albumId: "paper-moons",
    audioKey: "bloom",
    genre: "Indie",
    moods: ["maincharacter", "rainy"],
    plays: 6_440_227,
    year: 2026,
  },
  {
    id: "paper-3",
    title: "Runway Lights",
    artistId: "halo",
    albumId: "paper-moons",
    audioKey: "satellite",
    genre: "Electronic",
    moods: ["nightdrive", "electric"],
    plays: 3_558_991,
    year: 2026,
  },
  // Night Bus — Ryn Cassia
  {
    id: "nightbus-1",
    title: "Night Bus",
    artistId: "ryn",
    albumId: "night-bus",
    audioKey: "nightbus",
    genre: "Jazz-Hop",
    moods: ["nightdrive", "softfocus"],
    plays: 4_882_003,
    year: 2024,
  },
  {
    id: "nightbus-2",
    title: "Tram Bell",
    artistId: "ryn",
    albumId: "night-bus",
    audioKey: "bluehour",
    genre: "Lo-fi",
    moods: ["reset", "rainy"],
    plays: 2_118_774,
    year: 2024,
  },
  {
    id: "nightbus-3",
    title: "Pastelaria",
    artistId: "ryn",
    albumId: "night-bus",
    audioKey: "honey",
    genre: "Downtempo",
    moods: ["golden", "reset"],
    plays: 1_440_228,
    year: 2024,
  },
  // Satellite Lover — Tunde Grey
  {
    id: "satellite-1",
    title: "Satellite Lover",
    artistId: "tunde",
    albumId: "satellite-lover",
    audioKey: "satellite",
    genre: "Highlife",
    moods: ["golden", "maincharacter"],
    plays: 5_118_664,
    year: 2026,
    note: "Ayo Kéyé on guitar, recorded over a bad phone line.",
  },
  {
    id: "satellite-2",
    title: "Long Distance Man",
    artistId: "tunde",
    albumId: "satellite-lover",
    audioKey: "afterglow",
    genre: "Afro-fusion",
    moods: ["maincharacter", "softfocus"],
    plays: 2_881_009,
    year: 2026,
  },
  {
    id: "satellite-3",
    title: "Brass & Honey",
    artistId: "tunde",
    albumId: "satellite-lover",
    audioKey: "coconut",
    genre: "Soul",
    moods: ["golden", "sweat"],
    plays: 1_204_773,
    year: 2026,
  },
];

export const tracks: Track[] = rawTracks.map((track) => ({
  ...track,
  durationSec: AUDIO[track.audioKey].duration,
}));

/* ------------------------------------------------------------------ */
/*  Playlists                                                          */
/* ------------------------------------------------------------------ */

export const playlists: Playlist[] = [
  {
    id: "midnight-lagos",
    title: "Midnight in Lagos",
    subtitle: "Afro-fusion after dark — horns, humidity, headlights.",
    curator: "Happychordz",
    theme: { base: "#241026", a: "#FFC857", b: "#FF6B6B", motif: "arc" },
    trackIds: ["afterglow-1", "afterglow-3", "satellite-1", "coconut-2", "afterglow-2"],
    saves: 128_440,
    tag: "Editor's pick",
    mood: "nightdrive",
  },
  {
    id: "soft-static",
    title: "Soft Static",
    subtitle: "Dream pop with the edges sanded down.",
    curator: "Maren Sol",
    curatorId: "luna",
    theme: { base: "#131B33", a: "#8B7CFF", b: "#35D6C5", motif: "rings" },
    trackIds: ["bloom-1", "bloom-3", "paper-2", "bluehour-3", "bloom-2"],
    saves: 64_120,
    tag: "Made for you",
    mood: "softfocus",
  },
  {
    id: "concrete-choir-radio",
    title: "Concrete Choir Radio",
    subtitle: "Nairobi pressure, Lagos heat, 3am stamina.",
    curator: "OVUR",
    curatorId: "ovur",
    theme: { base: "#12111A", a: "#C4F36B", b: "#FFF9F0", motif: "stripes" },
    trackIds: ["concrete-1", "concrete-2", "concrete-3", "velvet-2", "grapefruit-2"],
    saves: 32_881,
    tag: "Underground",
    mood: "sweat",
  },
  {
    id: "sunday-reset",
    title: "Sunday Reset",
    subtitle: "Slow coffee, clean sheets, nothing urgent.",
    curator: "Happychordz",
    theme: { base: "#10251F", a: "#35D6C5", b: "#C4F36B", motif: "grid" },
    trackIds: ["bluehour-3", "nightbus-2", "honey-2", "bloom-3", "nightbus-3"],
    saves: 92_004,
    tag: "Wind down",
    mood: "reset",
  },
  {
    id: "golden-hour-drives",
    title: "Golden Hour Drives",
    subtitle: "Windows down. Sun on the dashboard. Nowhere to be.",
    curator: "Happychordz",
    theme: { base: "#2B1A10", a: "#FFC857", b: "#FF6B6B", motif: "orb" },
    trackIds: ["rain-3", "coconut-1", "afterglow-3", "satellite-3", "coconut-2"],
    saves: 210_338,
    tag: "Feel good",
    mood: "golden",
  },
  {
    id: "hyper-bloom",
    title: "Hyper Bloom",
    subtitle: "Two-minute songs with a sugar rush and a secret.",
    curator: "Zaire June",
    curatorId: "zaire",
    theme: { base: "#1D1433", a: "#FF6B9D", b: "#8B7CFF", motif: "bloom" },
    trackIds: ["grapefruit-1", "grapefruit-3", "velvet-1", "paper-1", "grapefruit-2"],
    saves: 48_772,
    tag: "New",
    mood: "electric",
  },
  {
    id: "low-light-high-volume",
    title: "Low Light, High Volume",
    subtitle: "For the basement, the rooftop and the last bus home.",
    curator: "Kito & The Static",
    curatorId: "kito",
    theme: { base: "#1A1230", a: "#FF6B9D", b: "#8B7CFF", motif: "type" },
    trackIds: ["velvet-1", "velvet-3", "concrete-2", "grapefruit-3", "rain-1"],
    saves: 77_229,
    tag: "Loud",
    mood: "electric",
  },
  {
    id: "first-light",
    title: "First Light",
    subtitle: "The quietest hour of the day, scored properly.",
    curator: "Happychordz",
    theme: { base: "#0F1B2C", a: "#8B7CFF", b: "#FFC857", motif: "waves" },
    trackIds: ["nightbus-1", "bluehour-1", "honey-3", "paper-2", "bloom-1"],
    saves: 56_118,
    tag: "Morning",
    mood: "softfocus",
  },
];

/* ------------------------------------------------------------------ */
/*  Vibe rooms                                                         */
/* ------------------------------------------------------------------ */

export const rooms: Room[] = [
  {
    id: "afterglow-listening-party",
    name: "Lagos Afterglow — listening party",
    hostId: "ayo",
    theme: { base: "#2A1526", a: "#FFC857", b: "#FF6B6B", motif: "arc" },
    listeners: 1_284,
    nowPlayingId: "afterglow-1",
    vibe: "Golden hour",
    topic: "Ayo is playing the EP front to back, then taking questions.",
    description:
      "The official first listen. Front to back, no skips, no shuffle — then the floor opens for questions and the two tracks that did not make the record.",
    isLive: true,
    visibility: "public",
    genre: "afro-fusion",
    queueIds: ["afterglow-1", "afterglow-2", "afterglow-3", "afterglow-4", "afterglow-5"],
    startedAt: "2026-12-10T17:45:00.000Z",
  },
  {
    id: "3am-ambient-club",
    name: "3AM Ambient Club",
    hostId: "sable",
    theme: { base: "#0F2033", a: "#35D6C5", b: "#C4F36B", motif: "grid" },
    listeners: 842,
    nowPlayingId: "bluehour-1",
    vibe: "Soft focus",
    topic: "No talking, just the good stuff. Blue hour on repeat.",
    description:
      "A silent, invitation-only booth. Heads down, lights low, one long ambient drift. Chat is read-only unless the host opens the floor.",
    isLive: true,
    visibility: "private",
    genre: "ambient-rnb",
    queueIds: ["bluehour-1", "bluehour-2", "bluehour-3"],
    startedAt: "2026-12-10T16:20:00.000Z",
    inviteCode: "BLUEHOUR",
  },
  {
    id: "afro-house-rooftop",
    name: "Afro House Rooftop",
    hostId: "ekla",
    theme: { base: "#0F2A24", a: "#C4F36B", b: "#35D6C5", motif: "waves" },
    listeners: 3_119,
    nowPlayingId: "coconut-1",
    vibe: "Sweat it out",
    topic: "Sunset set from Accra. Bring your own breeze.",
    description:
      "EKLA's sunset set, broadcast from a rooftop in Accra. Percussion-forward, mixed live, with the room voting on what comes next.",
    isLive: true,
    visibility: "public",
    genre: "alte",
    queueIds: ["coconut-1", "coconut-2", "coconut-3"],
    startedAt: "2026-12-10T17:05:00.000Z",
  },
  {
    id: "underground-radar-nairobi",
    name: "Underground Radar: Nairobi",
    hostId: "ovur",
    theme: { base: "#14121C", a: "#C4F36B", b: "#FFF9F0", motif: "stripes" },
    listeners: 502,
    nowPlayingId: "concrete-1",
    vibe: "Electric rush",
    topic: "This week's unreleased OVUR edits, played once and deleted.",
    description:
      "The radar room. Unreleased edits, demos and field recordings from Nairobi's warehouse scene. Nothing here gets a second play.",
    isLive: true,
    visibility: "public",
    genre: "underground",
    queueIds: ["concrete-1", "concrete-2", "concrete-3"],
    startedAt: "2026-12-10T18:10:00.000Z",
  },
  {
    id: "sad-girl-indie-hour",
    name: "Sad Girl Indie Hour",
    hostId: "luna",
    theme: { base: "#111B2F", a: "#8B7CFF", b: "#35D6C5", motif: "rings" },
    listeners: 1_776,
    nowPlayingId: "bloom-2",
    vibe: "Rainy window",
    topic: "Maren Sol is here. Yes, she will play the sad one.",
    description:
      "Luna holds the aux and Maren Sol is in the room. Reverb, rain and the songs you only play after midnight. Bring tissues.",
    isLive: true,
    visibility: "public",
    genre: "dream-pop",
    queueIds: ["bloom-1", "bloom-2", "bloom-3"],
    startedAt: "2026-12-10T18:25:00.000Z",
  },
  {
    id: "neo-soul-supper-club",
    name: "Neo-Soul Supper Club",
    hostId: "nia",
    theme: { base: "#33161F", a: "#FF6B9D", b: "#FFC857", motif: "bloom" },
    listeners: 2_004,
    nowPlayingId: "honey-1",
    vibe: "Main character",
    topic: "Dinner-party energy only. Candles encouraged.",
    description:
      "Nia's dinner service. Warm chords, low lights and a queue built from guest requests. The room closes when the coffee goes cold.",
    isLive: true,
    visibility: "public",
    genre: "neo-soul",
    queueIds: ["honey-1", "honey-2", "honey-3"],
    startedAt: "2026-12-10T17:30:00.000Z",
  },
];

/* ------------------------------------------------------------------ */
/*  Moods & genres                                                     */
/* ------------------------------------------------------------------ */

export const moods: Mood[] = [
  {
    id: "golden",
    name: "Golden Hour",
    blurb: "Warm, wide-open, sun on your shoulders.",
    theme: { base: "#2B1A10", a: "#FFC857", b: "#FF6B6B", motif: "orb" },
    accent: "#FFC857",
    energy: "mid",
  },
  {
    id: "nightdrive",
    name: "Night Drive",
    blurb: "Empty roads, full volume, no destination.",
    theme: { base: "#141126", a: "#8B7CFF", b: "#35D6C5", motif: "waves" },
    accent: "#8B7CFF",
    energy: "mid",
  },
  {
    id: "softfocus",
    name: "Soft Focus",
    blurb: "Dream pop, dim lights, quiet company.",
    theme: { base: "#131B33", a: "#8B7CFF", b: "#FF6B9D", motif: "rings" },
    accent: "#8B7CFF",
    energy: "low",
  },
  {
    id: "maincharacter",
    name: "Main Character",
    blurb: "Soundtrack your own slow-motion entrance.",
    theme: { base: "#33161F", a: "#FF6B9D", b: "#FFC857", motif: "bloom" },
    accent: "#FF6B9D",
    energy: "mid",
  },
  {
    id: "sweat",
    name: "Sweat It Out",
    blurb: "Club pressure, broken speakers, pure release.",
    theme: { base: "#14121C", a: "#C4F36B", b: "#FFF9F0", motif: "stripes" },
    accent: "#C4F36B",
    energy: "high",
  },
  {
    id: "rainy",
    name: "Rainy Window",
    blurb: "Low light, soft rain, nothing to prove.",
    theme: { base: "#101B2B", a: "#35D6C5", b: "#8B7CFF", motif: "grid" },
    accent: "#35D6C5",
    energy: "low",
  },
  {
    id: "reset",
    name: "Sunday Reset",
    blurb: "Clean sheets, slow coffee, deep breath.",
    theme: { base: "#10251F", a: "#C4F36B", b: "#35D6C5", motif: "waves" },
    accent: "#C4F36B",
    energy: "low",
  },
  {
    id: "electric",
    name: "Electric Rush",
    blurb: "Adrenaline with a melody — go faster.",
    theme: { base: "#1D1433", a: "#FF6B9D", b: "#8B7CFF", motif: "bloom" },
    accent: "#FF6B9D",
    energy: "high",
  },
];

export const genres: Genre[] = [
  {
    slug: "afro-fusion",
    name: "Afro-fusion",
    blurb: "Lagos in the future tense.",
    theme: { base: "#2A1526", a: "#FFC857", b: "#FF6B6B", motif: "arc" },
    count: 142,
  },
  {
    slug: "alte",
    name: "Alté",
    blurb: "Accra's off-centre pop.",
    theme: { base: "#0F2A24", a: "#C4F36B", b: "#35D6C5", motif: "waves" },
    count: 96,
  },
  {
    slug: "dream-pop",
    name: "Dream Pop",
    blurb: "Reverb as a love language.",
    theme: { base: "#111B2F", a: "#8B7CFF", b: "#35D6C5", motif: "rings" },
    count: 88,
  },
  {
    slug: "neo-soul",
    name: "Neo-Soul",
    blurb: "Warm chords, warmer rooms.",
    theme: { base: "#33161F", a: "#FF6B9D", b: "#FFC857", motif: "bloom" },
    count: 74,
  },
  {
    slug: "underground",
    name: "Underground",
    blurb: "Before it has a name.",
    theme: { base: "#14121C", a: "#C4F36B", b: "#FFF9F0", motif: "stripes" },
    count: 61,
  },
  {
    slug: "ambient-rnb",
    name: "Ambient R&B",
    blurb: "The long way home.",
    theme: { base: "#0F2033", a: "#35D6C5", b: "#C4F36B", motif: "grid" },
    count: 53,
  },
  {
    slug: "hyperpop",
    name: "Hyperpop",
    blurb: "Sugar, speed, and distortion.",
    theme: { base: "#1C1430", a: "#8B7CFF", b: "#FF6B9D", motif: "waves" },
    count: 47,
  },
  {
    slug: "indie-electronic",
    name: "Indie Electronic",
    blurb: "Guitars plugged into tomorrow.",
    theme: { base: "#1B1232", a: "#FF6B9D", b: "#8B7CFF", motif: "type" },
    count: 112,
  },
  {
    slug: "jazz-hop",
    name: "Jazz-Hop",
    blurb: "Broken pianos, perfect timing.",
    theme: { base: "#201A12", a: "#FFC857", b: "#C4F36B", motif: "grid" },
    count: 39,
  },
  {
    slug: "highlife",
    name: "Highlife",
    blurb: "Horns that refuse to sit down.",
    theme: { base: "#1A2412", a: "#C4F36B", b: "#FFC857", motif: "bloom" },
    count: 58,
  },
];

/* ------------------------------------------------------------------ */
/*  Selectors                                                          */
/* ------------------------------------------------------------------ */

const trackMap = new Map(tracks.map((track) => [track.id, track]));
const artistMap = new Map(artists.map((artist) => [artist.id, artist]));
const albumMap = new Map(albums.map((album) => [album.id, album]));
const playlistMap = new Map(playlists.map((playlist) => [playlist.id, playlist]));
const roomMap = new Map(rooms.map((room) => [room.id, room]));
const moodMap = new Map(moods.map((mood) => [mood.id, mood]));

export const getTrack = (id: string) => trackMap.get(id);
export const getArtist = (id: string) => artistMap.get(id);
export const getAlbum = (id: string) => albumMap.get(id);
export const getPlaylist = (id: string) => playlistMap.get(id);
export const getRoom = (id: string) => roomMap.get(id);
export const getMood = (id: MoodId) => moodMap.get(id);

export const tracksFrom = (ids: string[]) =>
  ids.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t));

export const albumTracks = (albumId: string) => {
  const album = albumMap.get(albumId);
  return album ? tracksFrom(album.trackIds) : [];
};

export const artistTracks = (artistId: string) =>
  tracks.filter((track) => track.artistId === artistId);

export const artistAlbums = (artistId: string) =>
  albums.filter((album) => album.artistId === artistId);

export const trackArtist = (track: Track) => artistMap.get(track.artistId);
export const trackAlbum = (track: Track) => albumMap.get(track.albumId);

export const playlistTracks = (playlist: Playlist) => tracksFrom(playlist.trackIds);

export const moodTracks = (moodId: MoodId) =>
  tracks.filter((track) => track.moods.includes(moodId));

export const trendingTracks = [...tracks]
  .sort((a, b) => b.plays - a.plays)
  .slice(0, 8);

export const newReleases = [...albums]
  .filter((album) => album.year === 2026)
  .slice(0, 6);

export const popularArtists = [...artists]
  .sort((a, b) => b.monthlyListeners - a.monthlyListeners)
  .slice(0, 8);

export const undergroundTracks = tracks.filter((track) =>
  ["ovur", "ryn", "sable"].includes(track.artistId),
);

/**
 * The catalogue stores the granular scene tags a track was filed under,
 * while the genre map groups them into navigable shelves. Keeping the
 * mapping here means /explore and /genres-style views never disagree.
 */
export const genreTrackTags: Record<string, string[]> = {
  "afro-fusion": ["Afro-fusion", "Afro-electronica", "Highlife"],
  alte: ["Alté", "Alt", "Alt-pop"],
  "dream-pop": ["Dream Pop", "Shoegaze"],
  "neo-soul": ["Neo-Soul", "Soul", "R&B", "Bolero"],
  underground: ["Underground Techno", "Experimental", "Club", "Electronic"],
  "ambient-rnb": ["Ambient R&B", "Downtempo", "Lo-fi"],
  hyperpop: ["Hyperpop", "Synth-pop", "Alt-pop"],
  "indie-electronic": ["Indie Electronic", "Indie", "Electronic"],
  "jazz-hop": ["Jazz-Hop", "Lo-fi"],
  highlife: ["Highlife", "Afro-fusion"],
};

export const getGenre = (slug: string) => genres.find((genre) => genre.slug === slug);

export const genreForTag = (tag: string) => {
  const entry = Object.entries(genreTrackTags).find(([, tags]) =>
    tags.some((item) => item.toLowerCase() === tag.toLowerCase()),
  );
  return entry ? getGenre(entry[0]) : undefined;
};

export const genreTracks = (slug: string) => {
  const tags = genreTrackTags[slug];
  if (!tags) return [];
  const normalised = new Set(tags.map((tag) => tag.toLowerCase()));
  return tracks.filter((track) => normalised.has(track.genre.toLowerCase()));
};

export const genreAlbums = (slug: string) => {
  const ids = new Set(genreTracks(slug).map((track) => track.albumId));
  return albums.filter((album) => ids.has(album.id));
};

export const genreArtists = (slug: string) => {
  const ids = new Set(genreTracks(slug).map((track) => track.artistId));
  return artists.filter((artist) => ids.has(artist.id));
};

export const artistTopTracks = (artistId: string, limit = 5) =>
  artistTracks(artistId)
    .sort((a, b) => b.plays - a.plays)
    .slice(0, limit);

export const relatedArtists = (artistId: string, limit = 4) => {
  const source = artistMap.get(artistId);
  if (!source) return [];
  return artists
    .filter((artist) => artist.id !== artistId)
    .map((artist) => ({
      artist,
      score: artist.genres.filter((genre) =>
        source.genres.some((own) => own.toLowerCase() === genre.toLowerCase()),
      ).length,
    }))
    .sort((a, b) => b.score - a.score || b.artist.monthlyListeners - a.artist.monthlyListeners)
    .slice(0, limit)
    .map((entry) => entry.artist);
};

export const featuredAlbumId = "lagos-afterglow";
export const featuredAlbum = albumMap.get(featuredAlbumId)!;
export const featuredTrack = trackMap.get("afterglow-1")!;

export const recentlyPlayedSeed = [
  "honey-1",
  "bloom-1",
  "bluehour-1",
  "velvet-1",
  "coconut-2",
  "paper-1",
];

export const likedSeed = ["afterglow-1", "honey-1", "bloom-1", "concrete-1", "paper-1"];
export const followedSeed = ["ayo", "ekla", "nia", "ovur"];

/* ------------------------------------------------------------------ */
/*  Formatting helpers                                                 */
/* ------------------------------------------------------------------ */

export const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

export const formatCount = (count: number) => {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(count >= 10_000 ? 0 : 1).replace(/\.0$/, "")}K`;
  return `${count}`;
};

export const totalRuntime = (list: Track[]) => {
  const seconds = list.reduce((sum, track) => sum + track.durationSec, 0);
  const mins = Math.round(seconds / 60);
  return `${mins} min`;
};

export const trackSubtitle = (track: Track) => {
  const artist = trackArtist(track);
  return artist ? artist.name : "Unknown artist";
};
