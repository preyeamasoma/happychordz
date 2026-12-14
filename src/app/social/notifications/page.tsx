import type { Metadata } from "next";
import { NotificationsView } from "@/components/social/club/NotificationsView";

export const metadata: Metadata = {
  title: "Notices — VibeRooms",
  description: "Reactions, invitations, battle results and club mentions.",
};

export default function NotificationsPage() {
  return <NotificationsView />;
}
