import type { Metadata } from "next";
import { MessagesView } from "@/components/social/club/MessagesView";

export const metadata: Metadata = {
  title: "Messages — VibeRooms",
  description: "Direct messages and genre group chats for the VibeRooms club.",
};

export default function MessagesPage() {
  return <MessagesView />;
}
