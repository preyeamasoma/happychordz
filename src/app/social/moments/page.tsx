import type { Metadata } from "next";
import { MomentsView } from "@/components/social/club/MomentsView";

export const metadata: Metadata = {
  title: "Music Moments — VibeRooms",
  description: "A song, a caption, twenty-four hours. Music stories from the VibeRooms club.",
};

export default function MomentsPage() {
  return <MomentsView />;
}
