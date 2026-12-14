import type { Metadata } from "next";
import { Suspense } from "react";
import { MoodRoute } from "@/components/moodmatch/MoodRoute";

export const metadata: Metadata = {
  title: "MoodMatch",
  description: "Pick a feeling, set the energy, and let MoodMatch score a running order from the catalogue.",
};

export default function MoodMatchPage() {
  return (
    <Suspense fallback={null}>
      <MoodRoute />
    </Suspense>
  );
}
