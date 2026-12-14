import type { Metadata } from "next";
import { BattlesView } from "@/components/social/club/BattlesView";

export const metadata: Metadata = {
  title: "Battle of the Vibes — VibeRooms",
  description: "Pick a side, defend it, and watch the club rankings move. Friendly music debates, decided by the floor.",
};

export default function BattlesPage() {
  return <BattlesView />;
}
