"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Sidebar, SidebarContents } from "@/components/shell/Sidebar";
import { MobileNav, TopBar } from "@/components/shell/TopBar";
import { PlayerBar } from "@/components/shell/PlayerBar";
import { QueuePanel } from "@/components/shell/QueuePanel";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { NowPlayingOverlay } from "@/components/shell/NowPlayingOverlay";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setPlayerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [menuOpen]);

  return (
    <div className="min-h-dvh bg-ink">
      <Sidebar />

      {menuOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 animate-fade bg-espresso/45"
          />
          <aside
            aria-label="Main navigation"
            className="absolute inset-y-0 left-0 w-[286px] animate-sheet-in overflow-y-auto hide-scrollbar border-r-2 border-espresso/25 bg-paper px-5 pb-10 pt-6 shadow-lift"
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation"
              className="press absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-[5px] border border-espresso/20 text-espresso/60 hover:text-espresso"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContents onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[248px]">
        <TopBar onOpenMenu={() => setMenuOpen(true)} onOpenSearch={() => setSearchOpen(true)} />
        <main className="mx-auto w-full max-w-[1560px] px-4 pb-[calc(var(--nav-h)+88px)] pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-[calc(var(--player-h)+40px)]">
          {children}
        </main>
      </div>

      <PlayerBar onExpand={() => setPlayerOpen(true)} />
      <MobileNav />
      <QueuePanel />
      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
      <NowPlayingOverlay open={playerOpen} onClose={() => setPlayerOpen(false)} />
    </div>
  );
}
