import type { ReactNode } from "react";
import { ClubShell } from "@/components/social/ClubShell";

export default function SocialLayout({ children }: { children: ReactNode }) {
  return <ClubShell>{children}</ClubShell>;
}
