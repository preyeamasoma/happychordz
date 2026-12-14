import type { Metadata } from "next";
import { UndergroundView } from "@/components/social/club/UndergroundView";

export const metadata: Metadata = {
  title: "The Underground — VibeRooms",
  description: "Underrated artists, community-curated hidden gems and the weekly underground radar.",
};

export default function UndergroundPage() {
  return <UndergroundView />;
}
