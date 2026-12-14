"use client";

import { useSearchParams } from "next/navigation";
import { moods } from "@/lib/data";
import { MoodMatch } from "./MoodMatch";

export function MoodRoute() {
  const params = useSearchParams();
  const mood = params.get("mood");
  const initial = mood && moods.some((entry) => entry.id === mood) ? mood : undefined;
  return <MoodMatch initialMood={initial} />;
}
