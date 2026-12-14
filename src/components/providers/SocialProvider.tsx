"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { levelForXp, type ChatMessage, type ClubNotification, type ClashEntry, type MusicMoment, type MomentBackground, type UndergroundPick, type XpLogEntry } from "@/lib/social/data";
import {
  notifications as seededNotifications,
  xpLogSeed,
} from "@/lib/social/data";
import type { MoodId } from "@/lib/data";

type savedDiscovery = { trackId: string; from: string };

export type SocialState = {
  follows: string[];
  saves: savedDiscovery[];
  momentReactions: Record<string, string[]>;
  moments: MusicMoment[];
  battleVotes: Record<string, string>;
  battleComments: { id: string; battleId: string; personId: string; side: string; text: string; hoursAgo: number }[];
  clashVotes: Record<string, string>;
  clashEntries: ClashEntry[];
  undergroundVotes: string[];
  undergroundSubmissions: UndergroundPick[];
  messages: Record<string, ChatMessage[]>;
  pollVotes: Record<string, string>;
  xp: number;
  xpLog: XpLogEntry[];
  notifications: ClubNotification[];
  read: string[];
  events: string[];
  mood: MoodId;
};

const STORAGE_KEY = "happychordz.social.v1";

const initial: SocialState = {
  follows: ["mina", "kofi", "thandi"],
  saves: [{ trackId: "concrete-1", from: "kofi" }],
  momentReactions: {},
  moments: [],
  battleVotes: {},
  battleComments: [],
  clashVotes: {},
  clashEntries: [],
  undergroundVotes: [],
  undergroundSubmissions: [],
  messages: {},
  pollVotes: {},
  xp: 2_450,
  xpLog: xpLogSeed,
  notifications: seededNotifications,
  read: [],
  events: ["e-2"],
  mood: "maincharacter",
};

type SocialContextValue = SocialState & {
  hydrated: boolean;
  unread: number;
  level: number;
  levelTitle: string;
  nextLevelXp: number;
  progress: number;
  isFollowingPerson: (personId: string) => boolean;
  togglePersonFollow: (personId: string) => boolean;
  isSaved: (trackId: string) => boolean;
  saveDiscovery: (trackId: string, from: string) => boolean;
  reactToMoment: (momentId: string, emoji: string) => void;
  addMoment: (input: { trackId: string; caption: string; mood: MoodId; background: MomentBackground }) => void;
  battleVote: (battleId: string) => string | undefined;
  voteBattle: (battleId: string, sideId: string) => void;
  addBattleComment: (battleId: string, sideId: string, text: string) => void;
  clashVote: (clashId: string) => string | undefined;
  voteClash: (clashId: string, entryId: string) => void;
  submitClashEntry: (clashId: string, input: { title: string; blurb: string; trackIds: string[] }) => void;
  hasUndergroundVote: (pickId: string) => boolean;
  voteUnderground: (pickId: string) => void;
  submitUnderground: (trackId: string, note: string) => void;
  sendMessage: (threadId: string, text: string) => void;
  pollVote: (pollId: string) => string | undefined;
  votePoll: (pollId: string, optionId: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  toggleEvent: (eventId: string) => boolean;
  setMood: (mood: MoodId) => void;
  award: (key: string, label: string, points: number) => void;
  resetClub: () => void;
};

const SocialContext = createContext<SocialContextValue | null>(null);

export function useSocial() {
  const ctx = useContext(SocialContext);
  if (!ctx) throw new Error("useSocial must be used inside SocialProvider");
  return ctx;
}

export function SocialProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SocialState>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<SocialState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          follows: Array.isArray(parsed.follows) ? parsed.follows : prev.follows,
          saves: Array.isArray(parsed.saves) ? parsed.saves : prev.saves,
          momentReactions: parsed.momentReactions ?? prev.momentReactions,
          moments: Array.isArray(parsed.moments) ? parsed.moments : prev.moments,
          battleVotes: parsed.battleVotes ?? prev.battleVotes,
          battleComments: Array.isArray(parsed.battleComments) ? parsed.battleComments : prev.battleComments,
          clashVotes: parsed.clashVotes ?? prev.clashVotes,
          clashEntries: Array.isArray(parsed.clashEntries) ? parsed.clashEntries : prev.clashEntries,
          undergroundVotes: Array.isArray(parsed.undergroundVotes) ? parsed.undergroundVotes : prev.undergroundVotes,
          undergroundSubmissions: Array.isArray(parsed.undergroundSubmissions) ? parsed.undergroundSubmissions : prev.undergroundSubmissions,
          messages: parsed.messages ?? prev.messages,
          pollVotes: parsed.pollVotes ?? prev.pollVotes,
          xp: typeof parsed.xp === "number" ? parsed.xp : prev.xp,
          xpLog: Array.isArray(parsed.xpLog) ? parsed.xpLog : prev.xpLog,
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : prev.notifications,
          read: Array.isArray(parsed.read) ? parsed.read : prev.read,
          events: Array.isArray(parsed.events) ? parsed.events : prev.events,
          mood: parsed.mood ?? prev.mood,
        }));
      }
    } catch {
      /* storage unavailable — keep the seeded club */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
  }, [state, hydrated]);

  const award = useCallback((key: string, label: string, points: number) => {
    setState((prev) => {
      if (prev.xpLog.some((entry) => entry.key === key)) return prev;
      return {
        ...prev,
        xp: prev.xp + points,
        xpLog: [{ key, label, points, at: Date.now() }, ...prev.xpLog].slice(0, 80),
      };
    });
  }, []);

  const isFollowingPerson = useCallback(
    (personId: string) => state.follows.includes(personId),
    [state.follows],
  );

  const togglePersonFollow = useCallback(
    (personId: string) => {
      const following = !state.follows.includes(personId);
      setState((prev) => ({
        ...prev,
        follows: following
          ? [personId, ...prev.follows]
          : prev.follows.filter((id) => id !== personId),
      }));
      if (following) award(`follow-${personId}`, "Followed a club member", 6);
      return following;
    },
    [state.follows, award],
  );

  const isSaved = useCallback(
    (trackId: string) => state.saves.some((entry) => entry.trackId === trackId),
    [state.saves],
  );

  const saveDiscovery = useCallback(
    (trackId: string, from: string) => {
      const saved = !state.saves.some((entry) => entry.trackId === trackId);
      setState((prev) => ({
        ...prev,
        saves: saved
          ? [{ trackId, from }, ...prev.saves]
          : prev.saves.filter((entry) => entry.trackId !== trackId),
      }));
      if (saved) award(`save-${trackId}`, "Saved a discovery", 4);
      return saved;
    },
    [state.saves, award],
  );

  const reactToMoment = useCallback(
    (momentId: string, emoji: string) => {
      const existing = state.momentReactions[momentId] ?? [];
      const adding = !existing.includes(emoji);
      setState((prev) => {
        const current = prev.momentReactions[momentId] ?? [];
        return {
          ...prev,
          momentReactions: {
            ...prev.momentReactions,
            [momentId]: adding ? [...current, emoji] : current.filter((item) => item !== emoji),
          },
        };
      });
      if (adding) award(`react-${momentId}`, "Reacted to a Music Moment", 2);
    },
    [state.momentReactions, award],
  );

  const addMoment = useCallback(
    (input: { trackId: string; caption: string; mood: MoodId; background: MomentBackground }) => {
      const moment: MusicMoment = {
        id: `moment-you-${Date.now()}`,
        personId: "you",
        trackId: input.trackId,
        caption: input.caption.trim() || "No caption. Let the song talk.",
        mood: input.mood,
        background: input.background,
        hoursAgo: 0,
        createdAt: Date.now(),
        listens: 0,
        reactions: {},
      };
      setState((prev) => ({ ...prev, moments: [moment, ...prev.moments] }));
      award(`moment-${moment.trackId}`, "Shared a Music Moment", 25);
    },
    [award],
  );

  const battleVote = useCallback(
    (battleId: string) => state.battleVotes[battleId],
    [state.battleVotes],
  );

  const voteBattle = useCallback(
    (battleId: string, sideId: string) => {
      setState((prev) => {
        if (prev.battleVotes[battleId] === sideId) return prev;
        return { ...prev, battleVotes: { ...prev.battleVotes, [battleId]: sideId } };
      });
      award(`battle-${battleId}`, "Voted in a Battle of the Vibes", 10);
    },
    [award],
  );

  const addBattleComment = useCallback(
    (battleId: string, sideId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      setState((prev) => ({
        ...prev,
        battleComments: [
          ...prev.battleComments,
          {
            id: `comment-${Date.now()}`,
            battleId,
            personId: "you",
            side: sideId,
            text: clean,
            hoursAgo: 0,
          },
        ],
      }));
      award(`comment-${battleId}`, "Defended a pick in a battle", 15);
    },
    [award],
  );

  const clashVote = useCallback(
    (clashId: string) => state.clashVotes[clashId],
    [state.clashVotes],
  );

  const voteClash = useCallback(
    (clashId: string, entryId: string) => {
      setState((prev) => {
        if (prev.clashVotes[clashId] === entryId) return prev;
        return { ...prev, clashVotes: { ...prev.clashVotes, [clashId]: entryId } };
      });
      award(`clash-vote-${clashId}`, "Voted in a SoundClash", 8);
    },
    [award],
  );

  const submitClashEntry = useCallback(
    (clashId: string, input: { title: string; blurb: string; trackIds: string[] }) => {
      if (!input.title.trim() || input.trackIds.length < 2) return;
      const entry: ClashEntry = {
        id: `clash-you-${Date.now()}`,
        title: input.title.trim(),
        curatorId: "you",
        blurb: input.blurb.trim() || "No notes. Just the mix.",
        trackIds: input.trackIds,
        votes: 0,
        clashId,
      };
      setState((prev) => ({ ...prev, clashEntries: [entry, ...prev.clashEntries] }));
      award(`clash-submit-${clashId}`, "Entered a SoundClash", 40);
    },
    [award],
  );

  const hasUndergroundVote = useCallback(
    (pickId: string) => state.undergroundVotes.includes(pickId),
    [state.undergroundVotes],
  );

  const voteUnderground = useCallback(
    (pickId: string) => {
      const voted = !state.undergroundVotes.includes(pickId);
      setState((prev) => ({
        ...prev,
        undergroundVotes: voted
          ? [...prev.undergroundVotes, pickId]
          : prev.undergroundVotes.filter((id) => id !== pickId),
      }));
      if (voted) award(`ug-vote-${pickId}`, "Boosted a hidden gem", 5);
    },
    [state.undergroundVotes, award],
  );

  const submitUnderground = useCallback(
    (trackId: string, note: string) => {
      if (!note.trim()) return;
      const pick: UndergroundPick = {
        id: `ug-you-${Date.now()}`,
        trackId,
        submittedBy: "you",
        note: note.trim(),
        votes: 0,
        week: 1,
        createdAt: Date.now(),
      };
      setState((prev) => ({ ...prev, undergroundSubmissions: [pick, ...prev.undergroundSubmissions] }));
      award(`ug-submit-${trackId}`, "Submitted a hidden gem", 35);
    },
    [award],
  );

  const sendMessage = useCallback(
    (threadId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const message: ChatMessage = {
        id: `msg-${Date.now()}`,
        personId: "you",
        text: clean,
        at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setState((prev) => ({
        ...prev,
        messages: {
          ...prev.messages,
          [threadId]: [...(prev.messages[threadId] ?? []), message],
        },
      }));
      award(`chat-${threadId}`, "Joined the conversation", 5);
    },
    [award],
  );

  const pollVote = useCallback(
    (pollId: string) => state.pollVotes[pollId],
    [state.pollVotes],
  );

  const votePoll = useCallback(
    (pollId: string, optionId: string) => {
      setState((prev) => {
        if (prev.pollVotes[pollId] === optionId) return prev;
        return { ...prev, pollVotes: { ...prev.pollVotes, [pollId]: optionId } };
      });
      award(`poll-${pollId}`, "Voted in a club poll", 5);
    },
    [award],
  );

  const markRead = useCallback((id: string) => {
    setState((prev) => (prev.read.includes(id) ? prev : { ...prev, read: [...prev.read, id] }));
  }, []);

  const markAllRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      read: Array.from(new Set([...prev.read, ...prev.notifications.map((item) => item.id)])),
    }));
  }, []);

  const toggleEvent = useCallback(
    (eventId: string) => {
      const joined = !state.events.includes(eventId);
      setState((prev) => ({
        ...prev,
        events: joined ? [...prev.events, eventId] : prev.events.filter((id) => id !== eventId),
      }));
      if (joined) award(`event-${eventId}`, "RSVP'd to a community event", 12);
      return joined;
    },
    [state.events, award],
  );

  const setMood = useCallback((mood: MoodId) => {
    setState((prev) => ({ ...prev, mood }));
  }, []);

  const resetClub = useCallback(() => {
    setState(initial);
  }, []);

  const level = levelForXp(state.xp);
  const unread = state.notifications.filter((item) => !state.read.includes(item.id)).length;

  const value = useMemo<SocialContextValue>(
    () => ({
      ...state,
      hydrated,
      unread,
      level: level.level,
      levelTitle: level.title,
      nextLevelXp: level.next?.min ?? level.min,
      progress: level.progress,
      isFollowingPerson,
      togglePersonFollow,
      isSaved,
      saveDiscovery,
      reactToMoment,
      addMoment,
      battleVote,
      voteBattle,
      addBattleComment,
      clashVote,
      voteClash,
      submitClashEntry,
      hasUndergroundVote,
      voteUnderground,
      submitUnderground,
      sendMessage,
      pollVote,
      votePoll,
      markRead,
      markAllRead,
      toggleEvent,
      setMood,
      award,
      resetClub,
    }),
    [
      state,
      hydrated,
      unread,
      level,
      isFollowingPerson,
      togglePersonFollow,
      isSaved,
      saveDiscovery,
      reactToMoment,
      addMoment,
      battleVote,
      voteBattle,
      addBattleComment,
      clashVote,
      voteClash,
      submitClashEntry,
      hasUndergroundVote,
      voteUnderground,
      submitUnderground,
      sendMessage,
      pollVote,
      votePoll,
      markRead,
      markAllRead,
      toggleEvent,
      setMood,
      award,
      resetClub,
    ],
  );

  return <SocialContext.Provider value={value}>{children}</SocialContext.Provider>;
}
