import type { Metadata } from "next";
import { PointsView } from "@/components/social/club/PointsView";

export const metadata: Metadata = {
  title: "VibePoints — VibeRooms",
  description: "Levels, badges and the points you earn for genuine contributions to the club.",
};

export default function PointsPage() {
  return <PointsView />;
}
