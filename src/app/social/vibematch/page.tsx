import type { Metadata } from "next";
import { VibeMatchView } from "@/components/social/club/VibeMatchView";

export const metadata: Metadata = {
  title: "VibeMatch — VibeRooms",
  description: "Music compatibility scored honestly. Find the members whose records live next to yours.",
};

export default function VibeMatchPage() {
  return <VibeMatchView />;
}
