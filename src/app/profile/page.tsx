import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Your listening identity, taste profile and Happychordz membership.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
