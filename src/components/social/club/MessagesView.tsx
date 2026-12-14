"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  AtSign,
  Check,
  ChevronLeft,
  MessageSquare,
  Plus,
  Search,
  Send,
  Users,
} from "lucide-react";
import { useSocial } from "@/components/providers/SocialProvider";
import { Avatar, Badge, Stamp } from "@/components/ui/primitives";
import { getTrack } from "@/lib/data";
import {
  getPerson,
  people,
  threads as seededThreads,
  type ChatMessage,
  type Thread,
} from "@/lib/social/data";
import { cn } from "@/lib/utils";
import { PersonBadge, TicketDivider } from "./ClubUI";

type Room = Thread & { messages: ChatMessage[] };

export function MessagesView() {
  const { messages: sent, sendMessage, pollVote, votePoll, follows } = useSocial();
  const [activeId, setActiveId] = useState<string>(seededThreads[0].id);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [picker, setPicker] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [opened, setOpened] = useState<string[]>([seededThreads[0].id]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("thread");
    if (requested) {
      setActiveId(requested);
      setOpened((prev) => (prev.includes(requested) ? prev : [...prev, requested]));
      setMobileOpen(true);
    }
  }, []);

  const rooms = useMemo<Room[]>(() => {
    const base = seededThreads.map((thread) => ({
      ...thread,
      messages: [...thread.messages, ...(sent[thread.id] ?? [])],
    }));
    const known = new Set(base.map((thread) => thread.id));
    const extras: Room[] = Object.keys(sent)
      .filter((id) => !known.has(id) && id.startsWith("dm-"))
      .map((id) => {
        const person = getPerson(id.slice(3));
        return {
          id,
          kind: "dm" as const,
          title: person?.name ?? "New conversation",
          personIds: [id.slice(3)],
          messages: sent[id],
        };
      });
    const active = activeId.startsWith("dm-") ? activeId.slice(3) : null;
    if (active && !known.has(activeId) && !extras.some((thread) => thread.id === activeId)) {
      const person = getPerson(active);
      if (person) {
        extras.push({ id: activeId, kind: "dm", title: person.name, personIds: [person.id], messages: [] });
      }
    }
    return [...base, ...extras];
  }, [sent, activeId]);

  const active = rooms.find((room) => room.id === activeId) ?? rooms[0];
  const filtered = rooms.filter((room) => {
    if (!query.trim()) return true;
    const needle = query.toLowerCase();
    return (
      room.title.toLowerCase().includes(needle) ||
      room.personIds.some((id) => getPerson(id)?.name.toLowerCase().includes(needle)) ||
      room.messages.some((message) => message.text.toLowerCase().includes(needle))
    );
  });

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [active?.id, active?.messages.length]);

  const openRoom = (id: string) => {
    setActiveId(id);
    setOpened((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setMobileOpen(true);
    setPicker(false);
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    sendMessage(active.id, draft);
    setDraft("");
  };

  const mention = (handle: string) => {
    setDraft((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${handle} `);
  };

  const poll = active.poll;
  const myPollVote = poll ? pollVote(poll.id) : undefined;
  const pollTotal = poll
    ? poll.options.reduce((sum, option) => sum + option.votes + (myPollVote === option.id ? 1 : 0), 0)
    : 0;

  const activePeople = active.personIds
    .map((id) => getPerson(id))
    .filter((person): person is NonNullable<typeof person> => Boolean(person));

  const unseeded = people.filter(
    (person) => !rooms.some((room) => room.kind === "dm" && room.personIds.includes(person.id)),
  );

  return (
    <div className="space-y-6">
      {/* Masthead ------------------------------------------------- */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-espresso/40">
            <span className="folio text-[11px] text-rose">08</span>
            <span className="h-px w-6 bg-espresso/25" />
            Messages · the club, backstage
          </p>
          <h1 className="display mt-2.5 text-[clamp(38px,6vw,68px)] leading-[0.88] text-espresso">
            Talk after
            <br />
            <span className="text-rose">the record.</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="flex h-8 items-center gap-1.5 border border-espresso/20 bg-paper-50 px-2.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-espresso/50">
            <Users className="h-3 w-3 text-rose" /> {rooms.filter((room) => room.kind === "group").length} group floors
          </span>
          <span className="flex h-8 items-center gap-1.5 border border-espresso/20 bg-paper-50 px-2.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-espresso/50">
            <MessageSquare className="h-3 w-3 text-rose" /> {rooms.filter((room) => room.kind === "dm").length} DMs
          </span>
        </div>
      </header>

      {/* Two-pane ------------------------------------------------- */}
      <section className="ticket overflow-hidden border-2 border-espresso/25 bg-paper-50">
        <div className="grid lg:grid-cols-[minmax(260px,340px)_1fr]">
          {/* Thread list (mobile: hidden when open) */}
          <div className={cn("border-espresso/20 lg:block lg:border-r", mobileOpen && "hidden")}>
            <div className="border-b border-espresso/15 p-3">
              <div className="flex items-center gap-2 border border-espresso/20 bg-paper px-2">
                <Search className="h-3.5 w-3.5 shrink-0 text-espresso/35" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search conversations"
                  aria-label="Search conversations"
                  className="h-8 w-full bg-transparent text-[11px] text-espresso outline-none placeholder:text-espresso/30"
                />
              </div>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-[8px] font-extrabold uppercase tracking-[0.16em] text-espresso/40">
                  {filtered.length} conversations
                </p>
                <button
                  type="button"
                  onClick={() => setPicker((open) => !open)}
                  className="press inline-flex h-6 items-center gap-1 border border-espresso/25 px-1.5 text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-espresso/60 hover:border-espresso/50"
                >
                  <Plus className="h-2.5 w-2.5" /> New
                </button>
              </div>
            </div>

            {picker ? (
              <div className="border-b border-espresso/15 bg-lime/30 p-2">
                <p className="px-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-leaf">Start a conversation</p>
                <div className="mt-1 max-h-[150px] overflow-y-auto">
                  {unseeded.length ? (
                    unseeded.map((person) => (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => openRoom(`dm-${person.id}`)}
                        className="flex w-full items-center gap-2 px-1 py-1.5 text-left hover:bg-paper/60"
                      >
                        <PersonBadge name={person.name} tone={person.tone} online={person.online} size="h-6 w-6" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[10.5px] font-bold text-espresso">{person.name}</span>
                          <span className="block truncate text-[8px] text-espresso/45">{person.status}</span>
                        </span>
                        <ArrowUpRight className="h-3 w-3 text-espresso/35" />
                      </button>
                    ))
                  ) : (
                    <p className="px-1 py-2 text-[9.5px] text-espresso/45">You already have a thread with everyone.</p>
                  )}
                </div>
              </div>
            ) : null}

            <div className="max-h-[520px] overflow-y-auto">
              {filtered.map((room) => {
                const last = room.messages[room.messages.length - 1];
                const person = room.kind === "dm" ? activePeopleFor(room) : undefined;
                const activeRow = room.id === active.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => openRoom(room.id)}
                    aria-current={activeRow ? "true" : undefined}
                    className={cn(
                      "flex w-full items-start gap-2.5 border-b border-espresso/10 px-3 py-2.5 text-left transition-colors last:border-0",
                      activeRow ? "bg-espresso text-paper" : "hover:bg-cream/[0.04]",
                    )}
                  >
                    <span className="relative shrink-0">
                      {room.kind === "dm" && person ? (
                        <PersonBadge
                          name={person.name}
                          tone={person.tone}
                          online={person.online}
                          size="h-8 w-8"
                          className={activeRow ? "[&>span:last-child]:border-espresso" : undefined}
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-espresso/25 bg-rose/15 text-rose">
                          <Users className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className={cn("truncate text-[11px] font-extrabold", activeRow ? "text-paper" : "text-espresso")}>
                          {room.title}
                        </span>
                        {room.kind === "group" ? (
                          <span className={cn("shrink-0 text-[7.5px] font-extrabold uppercase tracking-[0.1em]", activeRow ? "text-lime" : "text-rose")}>
                            group
                          </span>
                        ) : null}
                      </span>
                      <span className={cn("mt-0.5 block truncate text-[9px]", activeRow ? "text-paper/55" : "text-espresso/45")}>
                        {last ? `${last.personId === "you" ? "You: " : ""}${last.text}` : "No messages yet. Say something."}
                      </span>
                    </span>
                    {last ? (
                      <span className={cn("shrink-0 text-[7.5px] uppercase tracking-[0.08em]", activeRow ? "text-paper/40" : "text-espresso/30")}>
                        {last.at}
                      </span>
                    ) : null}
                  </button>
                );
              })}
              {!filtered.length ? (
                <p className="px-3 py-6 text-center text-[10px] text-espresso/45">Nothing matches “{query}”.</p>
              ) : null}
            </div>
          </div>

          {/* Conversation */}
          <div className={cn("flex min-h-[420px] flex-col", !mobileOpen && "hidden lg:flex")}>
            <div className="flex items-start gap-2.5 border-b border-espresso/15 bg-paper px-3 py-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Back to conversations"
                className="press flex h-7 w-7 shrink-0 items-center justify-center border border-espresso/20 text-espresso/60 lg:hidden"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="truncate text-[13px] font-extrabold text-espresso">{active.title}</p>
                  {active.kind === "group" ? <Badge tone="neutral">{active.genre}</Badge> : null}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  {activePeople.slice(0, 4).map((person) => (
                    <span key={person.id} className="flex items-center gap-1 text-[8.5px] text-espresso/45">
                      <span className={cn("h-1.5 w-1.5 rounded-full", person.online ? "bg-leaf" : "bg-espresso/20")} />
                      {person.name.split(" ")[0]}
                    </span>
                  ))}
                  {active.kind === "dm" && activePeople[0] ? (
                    <span className="text-[8.5px] uppercase tracking-[0.1em] text-espresso/35">
                      {activePeople[0].online ? activePeople[0].status : "Last seen earlier"}
                    </span>
                  ) : null}
                </div>
              </div>
              {active.kind === "dm" && activePeople[0] ? (
                <Link
                  href={`/social/people/${activePeople[0].id}`}
                  className="press hidden h-7 items-center gap-1 border border-espresso/25 px-2 text-[9px] font-bold text-espresso/60 hover:border-espresso/50 sm:inline-flex"
                >
                  Profile <ArrowUpRight className="h-3 w-3" />
                </Link>
              ) : null}
            </div>

            <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto bg-paper-50 px-3 py-4" style={{ maxHeight: 430 }}>
              {active.messages.length ? (
                active.messages.map((message) => {
                  const mine = message.personId === "you";
                  const person = getPerson(message.personId);
                  const track = message.trackId ? getTrack(message.trackId) : undefined;
                  return (
                    <div key={message.id} className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
                      {!mine ? (
                        person ? (
                          <PersonBadge name={person.name} tone={person.tone} size="h-6 w-6" />
                        ) : (
                          <Avatar name="HC" tone="#92745B" className="h-6 w-6 text-[8px]" />
                        )
                      ) : null}
                      <div className={cn("max-w-[78%]", mine && "text-right")}>
                        {!mine && active.kind === "group" ? (
                          <p className="mb-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-espresso/40">
                            {person?.name.split(" ")[0]}
                          </p>
                        ) : null}
                        <div
                          className={cn(
                            "inline-block border px-2.5 py-1.5 text-left text-[11px] leading-relaxed",
                            mine
                              ? "border-espresso bg-espresso text-paper"
                              : "border-espresso/15 bg-paper text-espresso",
                          )}
                        >
                          <p>{highlight(message.text)}</p>
                          {track ? (
                            <Link
                              href={`/albums/${track.albumId}`}
                              className={cn(
                                "mt-1.5 flex items-center gap-1.5 border px-1.5 py-1 text-[9px] font-bold",
                                mine ? "border-paper/25 text-lime" : "border-espresso/20 text-rose",
                              )}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" /> {track.title}
                            </Link>
                          ) : null}
                        </div>
                        <p className={cn("mt-0.5 text-[7.5px] uppercase tracking-[0.08em]", mine ? "text-espresso/30" : "text-espresso/30")}>
                          {message.at}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                  <MessageSquare className="h-6 w-6 text-espresso/20" />
                  <p className="mt-2 text-[11.5px] font-bold text-espresso/60">No messages yet.</p>
                  <p className="mt-0.5 max-w-[260px] text-[10px] leading-relaxed text-espresso/40">
                    Open with the record you cannot stop playing. It works every time.
                  </p>
                </div>
              )}

              {poll ? (
                <div className="mt-3 border border-espresso/20 bg-paper p-2.5">
                  <p className="flex items-center gap-1.5 text-[8px] font-extrabold uppercase tracking-[0.14em] text-rose">
                    <Check className="h-2.5 w-2.5" /> Club poll
                  </p>
                  <p className="mt-1 text-[11px] font-bold text-espresso">{poll.question}</p>
                  <div className="mt-2 space-y-1.5">
                    {poll.options.map((option) => {
                      const mine = myPollVote === option.id;
                      const votes = option.votes + (mine ? 1 : 0);
                      const percent = Math.round((votes / pollTotal) * 100);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => votePoll(poll.id, option.id)}
                          aria-pressed={mine}
                          className={cn(
                            "relative block w-full overflow-hidden border px-2 py-1 text-left",
                            mine ? "border-espresso" : "border-espresso/20 hover:border-espresso/50",
                          )}
                        >
                          <span className={cn("absolute inset-y-0 left-0", mine ? "bg-lime" : "bg-rose/10")} style={{ width: `${percent}%` }} />
                          <span className="relative flex items-center justify-between gap-2">
                            <span className="truncate text-[9.5px] font-bold text-espresso">{option.label}</span>
                            <span className="shrink-0 text-[8.5px] font-bold text-espresso/50">{percent}%</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[7.5px] uppercase tracking-[0.1em] text-espresso/35">{pollTotal} votes · one per member</p>
                </div>
              ) : null}
            </div>

            {/* Composer */}
            <form onSubmit={send} className="border-t border-espresso/15 bg-paper px-3 py-2.5">
              <div className="flex flex-wrap items-center gap-1 pb-1.5">
                {activePeople.slice(0, 3).map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => mention(person.handle)}
                    className="press inline-flex items-center gap-1 border border-espresso/15 px-1.5 py-0.5 text-[8px] font-bold text-espresso/50 hover:border-espresso/40 hover:text-espresso"
                  >
                    <AtSign className="h-2.5 w-2.5" /> {person.handle}
                  </button>
                ))}
                {follows.length ? (
                  <span className="ml-auto text-[8px] uppercase tracking-[0.1em] text-espresso/30">
                    {active.messages.length} messages
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={`Message ${active.kind === "group" ? active.title : activePeople[0]?.name.split(" ")[0] ?? "the club"}…`}
                  aria-label="Message"
                  className="h-9 w-full border border-espresso/25 bg-paper-50 px-2.5 text-[11.5px] text-espresso outline-none placeholder:text-espresso/30 focus:border-espresso"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="press flex h-9 w-9 shrink-0 items-center justify-center border border-espresso bg-espresso text-paper disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Group floors --------------------------------------------- */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {seededThreads
          .filter((thread) => thread.kind === "group")
          .map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => openRoom(thread.id)}
              className="ticket border border-espresso/20 bg-paper-50 p-3 text-left transition-colors hover:border-espresso/50"
            >
              <div className="flex items-center justify-between">
                <Stamp className="border-espresso/25 text-espresso/50">{thread.genre}</Stamp>
                <span className="text-[8px] uppercase tracking-[0.1em] text-espresso/35">
                  {thread.messages.length + (sent[thread.id]?.length ?? 0)} messages
                </span>
              </div>
              <p className="mt-2 text-[14px] font-extrabold text-espresso">{thread.title}</p>
              <p className="mt-0.5 line-clamp-1 text-[9.5px] text-espresso/45">
                {thread.messages[thread.messages.length - 1]?.text}
              </p>
              <TicketDivider className="my-2" />
              <div className="flex items-center gap-1.5">
                {thread.personIds.map((id) => {
                  const person = getPerson(id);
                  return person ? <PersonBadge key={id} name={person.name} tone={person.tone} online={person.online} size="h-5 w-5" /> : null;
                })}
                <span className="ml-auto inline-flex items-center gap-1 text-[8px] font-extrabold uppercase tracking-[0.1em] text-rose">
                  Open <ArrowUpRight className="h-2.5 w-2.5" />
                </span>
              </div>
            </button>
          ))}
      </section>
    </div>
  );
}

function activePeopleFor(room: Room) {
  return getPerson(room.personIds[0]);
}

function highlight(text: string) {
  const parts = text.split(/(@[a-z0-9_]+)/gi);
  return parts.map((part, index) =>
    part.startsWith("@") ? (
      <span key={index} className="font-extrabold text-rose">
        {part}
      </span>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}
