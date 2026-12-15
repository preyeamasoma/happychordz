"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export function Greeting() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const hour = now?.getHours() ?? 18;
  const greeting =
    hour < 5 ? "Still up" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const date = now
    ? new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(now)
    : "Monday, 8 December";

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-secondary">
          <span className="eyebrow">Now · {date}</span>
          <span className="h-3 w-px bg-cream/15" aria-hidden="true" />
          <span className="eyebrow">Lagos</span>
        </div>
        <h1 className="mt-2.5 font-display text-[26px] font-semibold leading-tight tracking-[-0.045em] text-cream sm:text-[31px]">
          {greeting}, Ada<span className="text-leaf">.</span>
        </h1>
      </div>

      <Link
        href="/moodmatch"
        className="group flex w-fit items-center gap-3 rounded-full border border-cream/10 bg-cream/[0.025] py-1.5 pl-1.5 pr-4 transition-all duration-300 hover:border-violet/40 hover:bg-violet/[0.07]"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet/15 text-violet">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <span className="text-left">
          <span className="block text-[12px] font-medium text-secondary">Not sure what to play?</span>
          <span className="block text-[12px] font-semibold text-cream/85 transition-colors group-hover:text-violet">
            Let MoodMatch decide
          </span>
        </span>
      </Link>
    </div>
  );
}
