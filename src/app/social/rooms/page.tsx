import type { Metadata } from "next";
import { RoomLobby } from "@/components/social/RoomLobby";
import { rooms } from "@/lib/data";

export const metadata: Metadata = {
  title: "Booths — VibeRooms",
  description:
    "Live listening booths hosted by artists and listeners. Join, listen on a shared clock and talk about the record.",
};

export default function SocialRoomsPage() {
  return <RoomLobby rooms={rooms} />;
}
