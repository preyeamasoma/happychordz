"use client";

import type { ReactNode } from "react";
import { LibraryProvider } from "@/components/providers/LibraryProvider";
import { PlayerProvider } from "@/components/providers/PlayerProvider";
import { SocialProvider } from "@/components/providers/SocialProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <LibraryProvider>
      <SocialProvider>
        <PlayerProvider>
          <ToastProvider>{children}</ToastProvider>
        </PlayerProvider>
      </SocialProvider>
    </LibraryProvider>
  );
}
