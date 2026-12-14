import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PersonView } from "@/components/social/club/PersonView";
import { getPerson, people } from "@/lib/social/data";

export function generateStaticParams() {
  return people.map((person) => ({ id: person.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const person = getPerson(id);
  if (!person) return { title: "Member not found" };
  return {
    title: `${person.name} — VibeRooms`,
    description: person.bio,
  };
}

export default async function ClubPersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const person = getPerson(id);
  if (!person) notFound();
  return <PersonView personId={person.id} />;
}
