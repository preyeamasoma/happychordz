import type { Metadata } from "next";
import { SoundClashView } from "@/components/social/club/SoundClashView";

export const metadata: Metadata = {
  title: "SoundClash — VibeRooms",
  description: "Four tracks, one theme. Build the mix, enter it, and let the club vote.",
};

export default function SoundClashPage() {
  return <SoundClashView />;
}
