import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomView } from "@/components/social/RoomView";
import { getRoom, rooms } from "@/lib/data";

export function generateStaticParams() {
  return rooms.map((room) => ({ id: room.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const room = getRoom(id);
  if (!room) return { title: "Room not found" };
  return {
    title: room.name,
    description: room.topic,
  };
}

export default async function RoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const room = getRoom(id);
  if (!room) notFound();
  return <RoomView roomId={room.id} />;
}
