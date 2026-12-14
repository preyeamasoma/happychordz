import {
  followedSeed,
  getArtist,
  getTrack,
  likedSeed,
  moods,
  playlists,
  rooms,
  type Artist,
  type MoodId,
  type Theme,
  type Track,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  VibeRooms — the club data model                                    */
/*  Seeded so the club feels alive on first load. Everything the       */
/*  listener changes lives in SocialProvider (localStorage), never      */
/*  here.                                                              */
/* ------------------------------------------------------------------ */

export type ClubPerson = {
  id: string;
  name: string;
  handle: string;
  city: string;
  bio: string;
  tone: string;
  genres: string[];
  artistIds: string[];
  trackIds: string[];
  mood: MoodId;
  nowPlayingId: string;
  status: string;
  online: boolean;
  level: number;
  xp: number;
  joined: string;
};

export type MomentBackground = "paper" | "lime" | "rose" | "espresso" | "clay";

export type MusicMoment = {
  id: string;
  personId: string;
  trackId: string;
  caption: string;
  mood: MoodId;
  background: MomentBackground;
  hoursAgo: number;
  /** present only for moments created in this browser */
  createdAt?: number;
  listens: number;
  reactions: Record<string, number>;
};

export type BattleComment = {
  id: string;
  battleId: string;
  personId: string;
  side: string;
  text: string;
  hoursAgo: number;
};

export type BattleSide = {
  id: string;
  label: string;
  sub: string;
  accent: string;
  votes: number;
};

export type Battle = {
  id: string;
  title: string;
  prompt: string;
  tag: string;
  closesInHours: number;
  sides: [BattleSide, BattleSide];
  comments: BattleComment[];
};

export type ClashEntry = {
  id: string;
  clashId?: string;
  title: string;
  curatorId: string;
  blurb: string;
  trackIds: string[];
  votes: number;
};

export type SoundClash = {
  id: string;
  title: string;
  prompt: string;
  theme: string;
  closesInHours: number;
  entries: ClashEntry[];
};

export type UndergroundPick = {
  id: string;
  trackId: string;
  submittedBy: string;
  note: string;
  votes: number;
  week: number;
  createdAt?: number;
};

export type EmergingAct = {
  artistId: string;
  note: string;
  growth: string;
  tag: string;
};

export type ChatMessage = {
  id: string;
  personId: string;
  text: string;
  at: string;
  trackId?: string;
};

export type Poll = {
  id: string;
  question: string;
  options: { id: string; label: string; votes: number }[];
};

export type Thread = {
  id: string;
  kind: "dm" | "group";
  title: string;
  personIds: string[];
  genre?: string;
  messages: ChatMessage[];
  poll?: Poll;
};

export type ClubNotification = {
  id: string;
  kind: "reaction" | "invite" | "battle" | "clash" | "mention" | "level" | "follow" | "event";
  title: string;
  body: string;
  hoursAgo: number;
  href: string;
  read?: boolean;
};

export type ClubEvent = {
  id: string;
  title: string;
  blurb: string;
  day: string;
  time: string;
  hostId: string;
  genre: string;
  attendees: number;
  roomId?: string;
  featured?: boolean;
};

export type Discussion = {
  id: string;
  title: string;
  mood: MoodId;
  personIds: string[];
  replies: number;
  roomId?: string;
};

export type BadgeDef = {
  id: string;
  name: string;
  description: string;
  icon: "headphones" | "disc" | "spark" | "flame" | "crown" | "radio" | "hand" | "bolt";
  tone: "lime" | "rose" | "clay" | "gold" | "leaf";
  earned: boolean;
  progress?: string;
};

export type XpLogEntry = {
  key: string;
  label: string;
  points: number;
  at: number;
};

/* ------------------------------------------------------------------ */
/*  Levels & VibePoints                                                */
/* ------------------------------------------------------------------ */

export const LEVELS = [
  { level: 1, title: "Newcomer", min: 0 },
  { level: 2, title: "Listener", min: 150 },
  { level: 3, title: "Crate Digger", min: 400 },
  { level: 4, title: "Tastemaker", min: 750 },
  { level: 5, title: "Scene Regular", min: 1_100 },
  { level: 6, title: "Music Head", min: 1_500 },
  { level: 7, title: "Vinyl Soul", min: 1_950 },
  { level: 8, title: "Music Explorer", min: 2_400 },
  { level: 9, title: "Trendsetter", min: 3_000 },
  { level: 10, title: "Headliner", min: 3_800 },
];

export function levelForXp(xp: number) {
  let current = LEVELS[0];
  for (const entry of LEVELS) if (xp >= entry.min) current = entry;
  const next = LEVELS.find((entry) => entry.min > xp) ?? null;
  return {
    ...current,
    next,
    progress: next ? Math.min(1, (xp - current.min) / (next.min - current.min)) : 1,
    toNext: next ? Math.max(0, next.min - xp) : 0,
  };
}

export const XP_VALUES = {
  moment: 25,
  reaction: 2,
  battleVote: 10,
  battleComment: 15,
  clashVote: 8,
  clashSubmit: 40,
  undergroundVote: 5,
  undergroundSubmit: 35,
  follow: 6,
  saveDiscovery: 4,
  eventJoin: 12,
  chat: 5,
};

/* ------------------------------------------------------------------ */
/*  People                                                             */
/* ------------------------------------------------------------------ */

export const people: ClubPerson[] = [
  {
    id: "mina",
    name: "Mina Adeyemi",
    handle: "minawav",
    city: "Lagos",
    bio: "Radio producer by day, floor-filler by night. I keep a running list of songs for the drive home.",
    tone: "#CB7087",
    genres: ["Afro-fusion", "Alté", "Alt-pop", "Highlife"],
    artistIds: ["ayo", "ekla", "tunde"],
    trackIds: ["afterglow-1", "coconut-1", "satellite-1", "afterglow-4"],
    mood: "golden",
    nowPlayingId: "coconut-1",
    status: "Cooking to Coconut Radio",
    online: true,
    level: 9,
    xp: 3_240,
    joined: "2025",
  },
  {
    id: "tobi",
    name: "Tobi Osei",
    handle: "tobios",
    city: "Accra",
    bio: "Neo-soul, candlelight, and a very serious vinyl habit. Ask me about the B-side.",
    tone: "#92745B",
    genres: ["Neo-Soul", "R&B", "Downtempo"],
    artistIds: ["nia", "sable", "luna"],
    trackIds: ["honey-1", "bluehour-1", "bloom-1", "honey-3"],
    mood: "softfocus",
    nowPlayingId: "honey-1",
    status: "Kitchen light, low volume",
    online: true,
    level: 7,
    xp: 2_180,
    joined: "2025",
  },
  {
    id: "kofi",
    name: "Kofi Mensah",
    handle: "kofi_afterdark",
    city: "Nairobi",
    bio: "Warehouse recordings, unreleased edits, and the 3am bus home. Underground only.",
    tone: "#4F6039",
    genres: ["Underground Techno", "Electronic", "Experimental"],
    artistIds: ["ovur", "ryn", "sable"],
    trackIds: ["concrete-1", "nightbus-1", "bluehour-3", "concrete-3"],
    mood: "electric",
    nowPlayingId: "concrete-1",
    status: "On the radar, headphones on",
    online: true,
    level: 11,
    xp: 4_460,
    joined: "2024",
  },
  {
    id: "lena",
    name: "Lena Park",
    handle: "lenapark",
    city: "Seoul",
    bio: "I make playlists for rain, windows down, and the ten minutes before you fall asleep.",
    tone: "#B0627C",
    genres: ["Dream Pop", "Alt-pop", "Indie"],
    artistIds: ["luna", "halo", "kito"],
    trackIds: ["bloom-2", "paper-1", "velvet-1", "bloom-3"],
    mood: "rainy",
    nowPlayingId: "bloom-2",
    status: "Rain on the window",
    online: false,
    level: 6,
    xp: 1_760,
    joined: "2025",
  },
  {
    id: "amara",
    name: "Amara Eze",
    handle: "amaraworld",
    city: "London",
    bio: "Main character energy, zero apologies. If it glitters and has a bassline, I am in.",
    tone: "#CB7087",
    genres: ["Afro-fusion", "Alté", "Alt-pop"],
    artistIds: ["ayo", "mara", "zaire"],
    trackIds: ["afterglow-3", "rain-1", "grapefruit-1", "afterglow-1"],
    mood: "maincharacter",
    nowPlayingId: "grapefruit-1",
    status: "Getting ready, obviously",
    online: true,
    level: 8,
    xp: 2_610,
    joined: "2025",
  },
  {
    id: "noor",
    name: "Noor Haddad",
    handle: "noorafterhours",
    city: "Cairo",
    bio: "Jazz-hop, lo-fi, and the last table at the pastelaria. I collect quiet songs.",
    tone: "#92745B",
    genres: ["Jazz-Hop", "Lo-fi", "Downtempo"],
    artistIds: ["ryn", "halo", "kito"],
    trackIds: ["nightbus-3", "paper-2", "velvet-2", "nightbus-2"],
    mood: "reset",
    nowPlayingId: "nightbus-3",
    status: "Six in the morning, still out",
    online: false,
    level: 5,
    xp: 1_320,
    joined: "2026",
  },
  {
    id: "diego",
    name: "Diego Alvarez",
    handle: "diegonoise",
    city: "Mexico City",
    bio: "Hyperpop, clipped guitars, and songs that sound like a camera flash.",
    tone: "#B98241",
    genres: ["Hyperpop", "Indie Electronic", "Synth-pop"],
    artistIds: ["zaire", "mara", "kito"],
    trackIds: ["grapefruit-2", "rain-3", "velvet-3", "grapefruit-3"],
    mood: "sweat",
    nowPlayingId: "grapefruit-2",
    status: "Speakers louder than sense",
    online: true,
    level: 7,
    xp: 2_030,
    joined: "2025",
  },
  {
    id: "ife",
    name: "Ife Balogun",
    handle: "ifesunday",
    city: "Lagos",
    bio: "Sunday sessions, palm wine, no phone. Alté and highlife until the neighbours complain.",
    tone: "#4F6039",
    genres: ["Alté", "Afro-fusion", "Highlife"],
    artistIds: ["ekla", "ayo", "tunde"],
    trackIds: ["coconut-2", "afterglow-2", "satellite-3", "coconut-3"],
    mood: "golden",
    nowPlayingId: "coconut-2",
    status: "Sunday, no phone",
    online: true,
    level: 6,
    xp: 1_540,
    joined: "2026",
  },
  {
    id: "sana",
    name: "Sana Iqbal",
    handle: "sanadrift",
    city: "Karachi",
    bio: "Ambient, downtempo, and long walks with no destination. I like music that leaves room.",
    tone: "#92745B",
    genres: ["Ambient", "Downtempo", "Lo-fi"],
    artistIds: ["sable", "ryn", "halo"],
    trackIds: ["bluehour-2", "nightbus-2", "paper-3", "bluehour-1"],
    mood: "nightdrive",
    nowPlayingId: "bluehour-2",
    status: "Driving with the windows down",
    online: false,
    level: 9,
    xp: 3_050,
    joined: "2024",
  },
  {
    id: "thandi",
    name: "Thandi Nkosi",
    handle: "thandisoul",
    city: "Johannesburg",
    bio: "Neo-soul, highlife, and dinner parties that end at 2am. Bring a bottle and a request.",
    tone: "#B0627C",
    genres: ["Neo-Soul", "Highlife", "R&B"],
    artistIds: ["nia", "tunde", "ekla"],
    trackIds: ["honey-3", "satellite-2", "coconut-3", "honey-2"],
    mood: "softfocus",
    nowPlayingId: "honey-3",
    status: "Dinner service, candles lit",
    online: true,
    level: 8,
    xp: 2_540,
    joined: "2025",
  },
  {
    id: "jules",
    name: "Jules Moreau",
    handle: "julesstatic",
    city: "Paris",
    bio: "Shoegaze, cheap guitars, good coats. I will defend the second album.",
    tone: "#B98241",
    genres: ["Indie", "Dream Pop", "Shoegaze"],
    artistIds: ["kito", "luna", "mara"],
    trackIds: ["velvet-1", "bloom-3", "rain-2", "velvet-3"],
    mood: "rainy",
    nowPlayingId: "velvet-1",
    status: "Second album truther",
    online: false,
    level: 4,
    xp: 980,
    joined: "2026",
  },
  {
    id: "tara",
    name: "Tara Bello",
    handle: "tarabello",
    city: "Abuja",
    bio: "Afro-house, sunrise sets, and a folder of unreleased edits. The floor is a conversation.",
    tone: "#CB7087",
    genres: ["Afro-fusion", "Alté", "Electronic"],
    artistIds: ["ekla", "ayo", "ovur"],
    trackIds: ["coconut-1", "afterglow-5", "concrete-2", "coconut-2"],
    mood: "sweat",
    nowPlayingId: "afterglow-5",
    status: "Sunrise set loading",
    online: true,
    level: 10,
    xp: 3_620,
    joined: "2024",
  },
];

export const SELF = {
  id: "you",
  name: "Ada Okafor",
  handle: "adaokafor",
  city: "Lagos",
  tone: "#CB7087",
  level: 8,
  xp: 2_450,
};

export const getPerson = (id: string) => people.find((person) => person.id === id);
export const getSelf = () => SELF;

export const fallbackTheme: Theme = { base: "#241A1B", a: "#CB7087", b: "#EDF7BD", motif: "arc" };

/* ------------------------------------------------------------------ */
/*  VibeMatch                                                          */
/* ------------------------------------------------------------------ */

export type Taste = {
  artistIds: string[];
  trackIds: string[];
  genres: string[];
  mood: MoodId;
};

export type Match = {
  score: number;
  sharedArtists: Artist[];
  sharedTracks: Track[];
  sharedGenres: string[];
  moodMatch: boolean;
};

const selfTracks = likedSeed.map((id) => getTrack(id)).filter((track): track is Track => Boolean(track));

export const selfTaste: Taste = {
  artistIds: followedSeed,
  trackIds: likedSeed,
  genres: Array.from(new Set(selfTracks.map((track) => track.genre))),
  mood: "maincharacter",
};

export const tasteFor = (person: ClubPerson): Taste => ({
  artistIds: person.artistIds,
  trackIds: person.trackIds,
  genres: person.genres,
  mood: person.mood,
});

export function scoreMatch(person: ClubPerson): Match {
  const artistIds = person.artistIds.filter((id) => selfTaste.artistIds.includes(id));
  const trackIds = person.trackIds.filter((id) => selfTaste.trackIds.includes(id));
  const sharedGenres = person.genres.filter((genre) => selfTaste.genres.includes(genre));
  const moodMatch = person.mood === selfTaste.mood;

  const score = Math.min(
    99,
    Math.max(
      52,
      56 + Math.min(33, artistIds.length * 11) + Math.min(27, trackIds.length * 9) + Math.min(12, sharedGenres.length * 4) + (moodMatch ? 4 : 0),
    ),
  );

  return {
    score,
    sharedArtists: artistIds
      .map((id) => getArtist(id))
      .filter((artist): artist is Artist => Boolean(artist)),
    sharedTracks: trackIds.map((id) => getTrack(id)).filter((track): track is Track => Boolean(track)),
    sharedGenres,
    moodMatch,
  };
}

/** Shared artists resolved against the catalogue. */
export function sharedArtistIds(person: ClubPerson) {
  return person.artistIds.filter((id) => selfTaste.artistIds.includes(id));
}

/** Every person scored, best match first. */
export function rankedMatches() {
  return people
    .map((person) => ({ person, match: scoreMatch(person) }))
    .sort((a, b) => b.match.score - a.match.score);
}

/* ------------------------------------------------------------------ */
/*  Music Moments                                                      */
/* ------------------------------------------------------------------ */

export const moments: MusicMoment[] = [
  {
    id: "moment-mina-1",
    personId: "mina",
    trackId: "afterglow-1",
    caption: "This is the song that made me move to Lagos. Still works.",
    mood: "golden",
    background: "paper",
    hoursAgo: 2,
    listens: 214,
    reactions: { "🔥": 18, "❤️": 11, "🫂": 4 },
  },
  {
    id: "moment-tobi-1",
    personId: "tobi",
    trackId: "honey-1",
    caption: "Kitchen at 1am. Somebody bring wine.",
    mood: "softfocus",
    background: "espresso",
    hoursAgo: 4,
    listens: 168,
    reactions: { "❤️": 22, "🕯️": 9, "🔥": 6 },
  },
  {
    id: "moment-kofi-1",
    personId: "kofi",
    trackId: "concrete-1",
    caption: "You weren't in the room. You missed it.",
    mood: "electric",
    background: "rose",
    hoursAgo: 6,
    listens: 302,
    reactions: { "🔥": 31, "⚡": 14, "😮": 8 },
  },
  {
    id: "moment-lena-1",
    personId: "lena",
    trackId: "bloom-2",
    caption: "For anyone driving home with the windows down.",
    mood: "nightdrive",
    background: "clay",
    hoursAgo: 8,
    listens: 141,
    reactions: { "🌧️": 16, "❤️": 12, "🚗": 5 },
  },
  {
    id: "moment-amara-1",
    personId: "amara",
    trackId: "grapefruit-1",
    caption: "Main character, no notes.",
    mood: "maincharacter",
    background: "lime",
    hoursAgo: 10,
    listens: 256,
    reactions: { "✨": 20, "🔥": 12, "💅": 7 },
  },
  {
    id: "moment-noor-1",
    personId: "noor",
    trackId: "nightbus-3",
    caption: "Pastelaria at 6am. The city is still asleep.",
    mood: "reset",
    background: "paper",
    hoursAgo: 13,
    listens: 97,
    reactions: { "☕": 11, "❤️": 8, "🌅": 6 },
  },
  {
    id: "moment-thandi-1",
    personId: "thandi",
    trackId: "honey-3",
    caption: "Say it twice if you mean it.",
    mood: "softfocus",
    background: "espresso",
    hoursAgo: 16,
    listens: 184,
    reactions: { "🕯️": 14, "❤️": 19, "🍷": 8 },
  },
  {
    id: "moment-ife-1",
    personId: "ife",
    trackId: "coconut-2",
    caption: "Sunday, palm wine, no phone.",
    mood: "golden",
    background: "clay",
    hoursAgo: 21,
    listens: 122,
    reactions: { "🌴": 15, "❤️": 9, "🍹": 6 },
  },
];

export const MOMENT_BACKGROUNDS: { id: MomentBackground; label: string; className: string; ink: string }[] = [
  { id: "paper", label: "Newsprint", className: "bg-paper", ink: "text-espresso" },
  { id: "lime", label: "Highlighter", className: "bg-lime", ink: "text-espresso" },
  { id: "rose", label: "Rose ink", className: "bg-rose", ink: "text-paper" },
  { id: "espresso", label: "After hours", className: "bg-espresso", ink: "text-paper" },
  { id: "clay", label: "Clay", className: "bg-clay", ink: "text-paper" },
];

export const MOMENT_REACTIONS = ["🔥", "❤️", "✨", "🫂", "😮", "🌧️"];

/* ------------------------------------------------------------------ */
/*  Battles                                                            */
/* ------------------------------------------------------------------ */

export const battles: Battle[] = [
  {
    id: "sunset-crown",
    title: "Who owns the sunset?",
    prompt: "Two Lagos heavyweights, one golden hour. Pick the record you would play as the sun drops.",
    tag: "Artist battle",
    closesInHours: 39,
    sides: [
      { id: "ayo", label: "Ayo Kéyé", sub: "Lagos Afterglow", accent: "#CB7087", votes: 1_842 },
      { id: "ekla", label: "EKLA", sub: "Coconut Radio", accent: "#4F6039", votes: 1_790 },
    ],
    comments: [
      { id: "bc-1", battleId: "sunset-crown", personId: "mina", side: "ayo", text: "Afterglow is literally named for this. Case closed.", hoursAgo: 3 },
      { id: "bc-2", battleId: "sunset-crown", personId: "ife", side: "ekla", text: "Coconut Radio has the percussion. You can dance to a sunset.", hoursAgo: 2 },
      { id: "bc-3", battleId: "sunset-crown", personId: "tara", side: "ekla", text: "EKLA on a rooftop is a religious experience.", hoursAgo: 1 },
    ],
  },
  {
    id: "afrobeats-amapiano",
    title: "Afrobeats vs Amapiano",
    prompt: "The big one. Which sound is running the next twelve months?",
    tag: "Genre battle",
    closesInHours: 74,
    sides: [
      { id: "afrobeats", label: "Afrobeats", sub: "Lagos to the world", accent: "#B98241", votes: 2_310 },
      { id: "amapiano", label: "Amapiano", sub: "Jozi log drums", accent: "#92745B", votes: 2_104 },
    ],
    comments: [
      { id: "bc-4", battleId: "afrobeats-amapiano", personId: "thandi", side: "amapiano", text: "The log drum is not a trend. It is a language.", hoursAgo: 5 },
      { id: "bc-5", battleId: "afrobeats-amapiano", personId: "amara", side: "afrobeats", text: "Afrobeats has the songs. Amapiano has the groove. Songs win.", hoursAgo: 4 },
    ],
  },
  {
    id: "old-new-hiphop",
    title: "Old-school vs modern hip-hop",
    prompt: "Boom-bap thesis versus the streaming era. Defend your side.",
    tag: "Era battle",
    closesInHours: 61,
    sides: [
      { id: "old", label: "Old-school", sub: "Dusty crates", accent: "#92745B", votes: 1_502 },
      { id: "new", label: "Modern", sub: "New rules", accent: "#CB7087", votes: 1_688 },
    ],
    comments: [
      { id: "bc-6", battleId: "old-new-hiphop", personId: "noor", side: "old", text: "A verse used to have to survive without a video.", hoursAgo: 7 },
      { id: "bc-7", battleId: "old-new-hiphop", personId: "diego", side: "new", text: "Modern production is its own instrument. Let it cook.", hoursAgo: 6 },
    ],
  },
  {
    id: "album-of-year",
    title: "Album of the year",
    prompt: "Two records, one crown. The club decides the year-end shelf.",
    tag: "Album battle",
    closesInHours: 96,
    sides: [
      { id: "lagos", label: "Lagos Afterglow", sub: "Ayo Kéyé", accent: "#B98241", votes: 2_210 },
      { id: "honeywired", label: "Honeywired", sub: "Nia Bloom", accent: "#B0627C", votes: 1_980 },
    ],
    comments: [
      { id: "bc-8", battleId: "album-of-year", personId: "tobi", side: "honeywired", text: "Honeywired is the one I keep coming back to at midnight.", hoursAgo: 9 },
    ],
  },
];

export const weeklyPoll: Poll = {
  id: "poll-summer",
  question: "Which sound owns the next summer?",
  options: [
    { id: "afro-house", label: "Afro-house", votes: 1_204 },
    { id: "amapiano", label: "Amapiano", votes: 986 },
    { id: "alte", label: "Alté", votes: 742 },
    { id: "hyperpop", label: "Hyperpop", votes: 388 },
  ],
};

/* ------------------------------------------------------------------ */
/*  SoundClash                                                         */
/* ------------------------------------------------------------------ */

export const soundClashes: SoundClash[] = [
  {
    id: "late-night",
    title: "Best late-night playlist",
    prompt: "Build the mix you would put on at 1am. Four tracks, no skips, no daylight.",
    theme: "Late night",
    closesInHours: 46,
    entries: [
      {
        id: "clash-late-1",
        title: "Taxi Home, Windows Up",
        curatorId: "noor",
        blurb: "Rain, sodium lights, one confession. Ends before you get to the door.",
        trackIds: ["nightbus-1", "bluehour-2", "bloom-2", "paper-2"],
        votes: 412,
      },
      {
        id: "clash-late-2",
        title: "After the Last Train",
        curatorId: "sana",
        blurb: "For the walk home when the city has finally gone quiet.",
        trackIds: ["nightbus-3", "bluehour-1", "paper-3", "afterglow-4"],
        votes: 388,
      },
      {
        id: "clash-late-3",
        title: "Kitchen Floor, 2AM",
        curatorId: "tobi",
        blurb: "Neo-soul and a very slow conversation. Let it breathe.",
        trackIds: ["honey-1", "honey-3", "velvet-2", "bloom-3"],
        votes: 361,
      },
      {
        id: "clash-late-4",
        title: "No Sleep, All Bass",
        curatorId: "kofi",
        blurb: "The anti-playlist. You are not going home yet.",
        trackIds: ["concrete-1", "concrete-3", "grapefruit-2", "velvet-3"],
        votes: 297,
      },
    ],
  },
  {
    id: "gym",
    title: "Ultimate gym playlist",
    prompt: "Four tracks that add ten kilos to the bar. Prove it.",
    theme: "Training",
    closesInHours: 120,
    entries: [
      { id: "clash-gym-1", title: "PR Season", curatorId: "diego", blurb: "No ballads. No mercy.", trackIds: ["grapefruit-2", "rain-3", "velvet-3", "concrete-3"], votes: 208 },
      { id: "clash-gym-2", title: "Run the Bridge", curatorId: "tara", blurb: "Sunrise cardio, Lagos bridge, zero excuses.", trackIds: ["coconut-1", "afterglow-3", "concrete-2", "coconut-2"], votes: 176 },
    ],
  },
];

export const clashWinners = [
  { id: "winner-1", title: "Heartbreak, But Make It Dance", curatorId: "amara", clash: "Best heartbreak playlist", votes: 1_044, week: "Last week" },
  { id: "winner-2", title: "Nigerian Party, No Skips", curatorId: "ife", clash: "Best Nigerian party playlist", votes: 932, week: "Two weeks ago" },
  { id: "winner-3", title: "Slow Burn Sunday", curatorId: "thandi", clash: "Best Sunday morning playlist", votes: 811, week: "Three weeks ago" },
];

/* ------------------------------------------------------------------ */
/*  The Underground                                                    */
/* ------------------------------------------------------------------ */

export const undergroundPicks: UndergroundPick[] = [
  { id: "ug-1", trackId: "concrete-1", submittedBy: "kofi", note: "Recorded in a stairwell in Nairobi. You can hear the room breathing.", votes: 318, week: 1 },
  { id: "ug-2", trackId: "bluehour-2", submittedBy: "sana", note: "Sable Ray is three releases in and still sounds like nobody else.", votes: 274, week: 1 },
  { id: "ug-3", trackId: "nightbus-1", submittedBy: "noor", note: "Ryn Cassia writes the last song on the night bus home. Every time.", votes: 241, week: 1 },
  { id: "ug-4", trackId: "velvet-1", submittedBy: "jules", note: "Cheap guitar, expensive feeling. Kito & The Static deserve the floor.", votes: 199, week: 1 },
  { id: "ug-5", trackId: "paper-1", submittedBy: "lena", note: "Halo Jane makes songs that sound like a room you almost remember.", votes: 177, week: 1 },
  { id: "ug-6", trackId: "concrete-3", submittedBy: "tara", note: "Pressure System is a warehouse at 4am. Submit it to your friends.", votes: 154, week: 1 },
];

export const emergingActs: EmergingAct[] = [
  { artistId: "ovur", note: "Nairobi warehouse edits, played once and deleted.", growth: "+38% this month", tag: "Radar pick" },
  { artistId: "ryn", note: "Night-bus ballads with a drum machine and a borrowed mic.", growth: "+24% this month", tag: "One to watch" },
  { artistId: "sable", note: "Ambient R&B from a room with the lights off.", growth: "+19% this month", tag: "Slow burn" },
  { artistId: "kito", note: "Cheap guitars, big rooms, no apologies.", growth: "+12% this month", tag: "Newly submitted" },
];

/* ------------------------------------------------------------------ */
/*  MoodSync discussions                                               */
/* ------------------------------------------------------------------ */

export const discussions: Discussion[] = [
  { id: "disc-1", title: "What are you playing at 2am?", mood: "nightdrive", personIds: ["noor", "sana", "kofi"], replies: 46, roomId: "3am-ambient-club" },
  { id: "disc-2", title: "Songs that feel like a film scene", mood: "maincharacter", personIds: ["amara", "mina", "diego"], replies: 38 },
  { id: "disc-3", title: "The record you play after a long week", mood: "reset", personIds: ["tobi", "thandi", "lena"], replies: 31 },
  { id: "disc-4", title: "Best song to open a rooftop set", mood: "sweat", personIds: ["tara", "ife", "kofi"], replies: 27, roomId: "afro-house-rooftop" },
  { id: "disc-5", title: "Comfort songs, no guilty pleasures", mood: "softfocus", personIds: ["tobi", "thandi", "jules"], replies: 52 },
  { id: "disc-6", title: "What does golden hour sound like to you?", mood: "golden", personIds: ["mina", "ife", "amara"], replies: 24 },
  { id: "disc-7", title: "Songs for staring out of a rainy window", mood: "rainy", personIds: ["lena", "jules", "sana"], replies: 19 },
  { id: "disc-8", title: "High BPM, clear head", mood: "electric", personIds: ["kofi", "diego", "tara"], replies: 33 },
];

/* ------------------------------------------------------------------ */
/*  Messages                                                           */
/* ------------------------------------------------------------------ */

export const threads: Thread[] = [
  {
    id: "dm-mina",
    kind: "dm",
    title: "Mina Adeyemi",
    personIds: ["mina"],
    messages: [
      { id: "m-1", personId: "mina", text: "That moment you shared last night — the one with the windows down?", at: "21:38" },
      { id: "m-2", personId: "you", text: "Guilty. It was the only song that made sense at 1am.", at: "21:40" },
      { id: "m-3", personId: "mina", text: "I put it on the club speakers this morning. It held up.", at: "21:41" },
      { id: "m-4", personId: "mina", text: "Come to the rooftop set on Friday? I'll save you a spot by the rail.", at: "21:42" },
    ],
  },
  {
    id: "dm-kofi",
    kind: "dm",
    title: "Kofi Mensah",
    personIds: ["kofi"],
    messages: [
      { id: "k-1", personId: "kofi", text: "Underground Radar is back on Thursday. No recordings leave the room.", at: "18:05" },
      { id: "k-2", personId: "you", text: "I'm in. Bring the OVUR edit?", at: "18:09" },
      { id: "k-3", personId: "kofi", text: "Obviously. Bring headphones, the speakers are terrible.", at: "18:10" },
    ],
  },
  {
    id: "group-afro",
    kind: "group",
    title: "Afro-fusion floor",
    personIds: ["mina", "ife", "tara"],
    genre: "Afro-fusion",
    messages: [
      { id: "g-1", personId: "ife", text: "Friday's set list is almost done. We need one more closer.", at: "17:20" },
      { id: "g-2", personId: "tara", text: "Something everyone knows but nobody played this month.", at: "17:22" },
      { id: "g-3", personId: "mina", text: "I have a candidate. Vote below 👇", at: "17:24" },
    ],
    poll: {
      id: "poll-closer",
      question: "Which track closes Friday's rooftop?",
      options: [
        { id: "coconut-1", label: "Coconut Radio — EKLA", votes: 14 },
        { id: "afterglow-1", label: "Lagos Afterglow — Ayo Kéyé", votes: 11 },
        { id: "satellite-1", label: "Satellite Lover — Tunde Grey", votes: 6 },
      ],
    },
  },
  {
    id: "group-3am",
    kind: "group",
    title: "3AM Club",
    personIds: ["sana", "lena", "kofi"],
    genre: "Ambient / downtempo",
    messages: [
      { id: "g-4", personId: "sana", text: "The room is quiet tonight. Blue hour, one long drift.", at: "02:14" },
      { id: "g-5", personId: "lena", text: "Saving this for the drive home. Thank you.", at: "02:18" },
      { id: "g-6", personId: "kofi", text: "No talking. Just the good stuff.", at: "02:21" },
    ],
  },
  {
    id: "dm-thandi",
    kind: "dm",
    title: "Thandi Nkosi",
    personIds: ["thandi"],
    messages: [
      { id: "t-1", personId: "thandi", text: "Supper club is at mine on Sunday. Bring a request, not a bottle.", at: "12:04" },
      { id: "t-2", personId: "you", text: "Request: the one with the horns. You know the one.", at: "12:11" },
      { id: "t-3", personId: "thandi", text: "Say it twice and I'll play it.", at: "12:12" },
    ],
  },
];

export const groupChats = threads.filter((thread) => thread.kind === "group");

/* ------------------------------------------------------------------ */
/*  Notifications, events, badges                                      */
/* ------------------------------------------------------------------ */

export const notifications: ClubNotification[] = [
  {
    id: "n-1",
    kind: "reaction",
    title: "Mina reacted to your moment",
    body: "🔥 on “That bassline is a personality trait.”",
    hoursAgo: 1,
    href: "/social/moments",
  },
  {
    id: "n-2",
    kind: "invite",
    title: "Kofi invited you to Underground Radar",
    body: "Thursday · 22:00 · unreleased edits, one play only",
    hoursAgo: 3,
    href: "/social/underground",
  },
  {
    id: "n-3",
    kind: "battle",
    title: "Sunset Crown is nearly tied",
    body: "Ayo 1,842 · EKLA 1,790 — your vote decides it",
    hoursAgo: 5,
    href: "/social/battles",
  },
  {
    id: "n-4",
    kind: "clash",
    title: "SoundClash voting is open",
    body: "Best late-night playlist · 4 entries · closes in 46h",
    hoursAgo: 7,
    href: "/social/soundclash",
  },
  {
    id: "n-5",
    kind: "mention",
    title: "Nia mentioned you",
    body: "“@ada you would love this one” in Neo-Soul Supper Club",
    hoursAgo: 11,
    href: "/social/messages",
  },
  {
    id: "n-6",
    kind: "level",
    title: "You reached Level 8",
    body: "Music Explorer · 2,450 / 3,000 XP",
    hoursAgo: 26,
    href: "/social/points",
  },
];

export const events: ClubEvent[] = [
  {
    id: "e-1",
    title: "Afrobeats vs Amapiano — live debate",
    blurb: "Two sides, one aux, zero neutrality. The club votes live between rounds.",
    day: "Fri 12 Dec",
    time: "19:00",
    hostId: "mina",
    genre: "Afro-fusion",
    attendees: 214,
    roomId: "afterglow-listening-party",
    featured: true,
  },
  {
    id: "e-2",
    title: "Underground Radar: Nairobi",
    blurb: "OVUR plays unreleased edits once. No recordings, no repeats.",
    day: "Thu 11 Dec",
    time: "22:00",
    hostId: "ovur",
    genre: "Underground",
    attendees: 502,
    roomId: "underground-radar-nairobi",
  },
  {
    id: "e-3",
    title: "Neo-Soul Supper Club",
    blurb: "Dinner service, guest requests, candles. The room closes when the coffee goes cold.",
    day: "Sun 14 Dec",
    time: "20:30",
    hostId: "nia",
    genre: "Neo-Soul",
    attendees: 2_004,
    roomId: "neo-soul-supper-club",
  },
  {
    id: "e-4",
    title: "SoundClash listening party",
    blurb: "Finalists play their four-track mixes live. The club votes in the room.",
    day: "Wed 17 Dec",
    time: "21:00",
    hostId: "tara",
    genre: "Open format",
    attendees: 186,
    roomId: "afro-house-rooftop",
  },
];

export const badges: BadgeDef[] = [
  { id: "music-head", name: "Music Head", description: "Shared ten songs the club actually saved.", icon: "headphones", tone: "lime", earned: true },
  { id: "vinyl-soul", name: "Vinyl Soul", description: "Sat through a full record in a listening room.", icon: "disc", tone: "gold", earned: true },
  { id: "trendsetter", name: "Trendsetter", description: "A discovery of yours reached the weekly radar.", icon: "spark", tone: "rose", earned: true },
  { id: "room-regular", name: "Room Regular", description: "Joined twenty live booths.", icon: "radio", tone: "leaf", earned: true, progress: "20 / 20" },
  { id: "deep-listener", name: "Deep Listener", description: "Completed a full album in three different rooms.", icon: "flame", tone: "clay", earned: true },
  { id: "scene-builder", name: "Scene Builder", description: "Host a listening party with 50+ listeners.", icon: "crown", tone: "gold", earned: false, progress: "0 / 1 hosted" },
  { id: "taste-maker", name: "Taste Maker", description: "Win a SoundClash with an original playlist.", icon: "spark", tone: "rose", earned: false, progress: "0 / 1 win" },
  { id: "first-floor", name: "First On The Floor", description: "Join a booth in its first ten minutes.", icon: "bolt", tone: "lime", earned: false, progress: "3 / 5 early joins" },
  { id: "hand-up", name: "Hand Up", description: "Defend a pick in a Battle of the Vibes.", icon: "hand", tone: "clay", earned: true },
];

export const xpLogSeed: XpLogEntry[] = [
  { key: "seed-moment", label: "Shared a Music Moment", points: 25, at: Date.now() - 1000 * 60 * 42 },
  { key: "seed-vote", label: "Voted in Sunset Crown", points: 10, at: Date.now() - 1000 * 60 * 60 * 4 },
  { key: "seed-discovery", label: "Saved a discovery from Kofi", points: 4, at: Date.now() - 1000 * 60 * 60 * 9 },
  { key: "seed-clash", label: "Entered Best late-night playlist", points: 40, at: Date.now() - 1000 * 60 * 60 * 22 },
  { key: "seed-event", label: "RSVP'd to Underground Radar", points: 12, at: Date.now() - 1000 * 60 * 60 * 31 },
  { key: "seed-battle", label: "Defended your pick in a battle", points: 15, at: Date.now() - 1000 * 60 * 60 * 47 },
];

export const leaderboard = [
  ...people.map((person) => ({ id: person.id, name: person.name, tone: person.tone, level: person.level, xp: person.xp, self: false })),
  { id: "you", name: "Ada Okafor", tone: "#CB7087", level: 8, xp: 2_450, self: true },
].sort((a, b) => b.xp - a.xp);

export const notificationCount = notifications.length;

/* ------------------------------------------------------------------ */
/*  Small shared helpers                                               */
/* ------------------------------------------------------------------ */

export const trackTheme = (trackId: string) => {
  const track = getTrack(trackId);
  return track ? playlists.find((playlist) => playlist.trackIds.includes(trackId))?.theme : undefined;
};

export const moodLabel = (moodId: MoodId) => moods.find((mood) => mood.id === moodId)?.name ?? moodId;
export const moodAccent = (moodId: MoodId) => moods.find((mood) => mood.id === moodId)?.accent ?? "#92745B";

export const roomFor = (id: string) => rooms.find((room) => room.id === id);

export const hoursLabel = (hours: number) => {
  if (hours < 1) return "just now";
  if (hours < 24) return `${Math.round(hours)}h ago`;
  return `${Math.round(hours / 24)}d ago`;
};
