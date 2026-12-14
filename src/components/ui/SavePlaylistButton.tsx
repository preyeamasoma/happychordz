"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useLibrary } from "@/components/providers/LibraryProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { getPlaylist } from "@/lib/data";
import { buttonStyles } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function SavePlaylistButton({
  playlistId,
  className,
  size = "md",
  variant,
}: {
  playlistId: string;
  className?: string;
  size?: "sm" | "md";
  /** Force a variant — use `cream` on dark hero panels. */
  variant?: "primary" | "cream" | "outline" | "ghost" | "dark" | "accent";
}) {
  const { isSaved, toggleSavePlaylist } = useLibrary();
  const { pushToast } = useToast();
  const saved = isSaved(playlistId);
  const playlist = getPlaylist(playlistId);

  return (
    <button
      type="button"
      onClick={() => {
        const next = toggleSavePlaylist(playlistId);
        pushToast({
          title: next ? "Saved to your library" : "Removed from your library",
          description: playlist?.title,
          accent: next ? "aqua" : "violet",
        });
      }}
      aria-pressed={saved}
      className={buttonStyles({
        variant: variant ?? (saved ? "outline" : "dark"),
        size,
        className: cn("group", className),
      })}
    >
      {saved ? (
        <BookmarkCheck className="h-3.5 w-3.5 text-aqua" />
      ) : (
        <Bookmark className="h-3.5 w-3.5" />
      )}
      {saved ? "Saved" : "Save"}
    </button>
  );
}
