import type { Metadata } from "next";
import { HubView } from "@/components/social/club/HubView";

export const metadata: Metadata = {
  title: "VibeRooms — the club floor",
  description:
    "The VibeRooms members' floor: live listening booths, VibeMatch, Music Moments, The Underground, Battles, MoodSync, SoundClash and VibePoints.",
};

export default function SocialPage() {
  return <HubView />;
}
