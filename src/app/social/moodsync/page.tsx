import type { Metadata } from "next";
import { MoodSyncView } from "@/components/social/club/MoodSyncView";

export const metadata: Metadata = {
  title: "MoodSync — VibeRooms",
  description: "Tell the club how you feel. MoodSync answers with people, playlists, rooms and conversations.",
};

export default function MoodSyncPage() {
  return <MoodSyncView />;
}
