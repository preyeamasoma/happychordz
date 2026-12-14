import type { Metadata } from "next";
import { EventsView } from "@/components/social/club/EventsView";

export const metadata: Metadata = {
  title: "Club programme — VibeRooms",
  description: "Listening parties, debates and community nights at the VibeRooms club.",
};

export default function EventsPage() {
  return <EventsView />;
}
