"use client";

import { Check, Plus } from "lucide-react";
import { useLibrary } from "@/components/providers/LibraryProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { getArtist } from "@/lib/data";
import { buttonStyles } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function FollowButton({
  artistId,
  className,
  size = "md",
  variant,
}: {
  artistId: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Force a variant — use `cream` on dark hero panels. */
  variant?: "primary" | "cream" | "outline" | "ghost" | "dark" | "accent";
}) {
  const { isFollowing, toggleFollow } = useLibrary();
  const { pushToast } = useToast();
  const following = isFollowing(artistId);
  const artist = getArtist(artistId);

  return (
    <button
      type="button"
      onClick={() => {
        const next = toggleFollow(artistId);
        pushToast({
          title: next ? `Following ${artist?.name}` : `Unfollowed ${artist?.name}`,
          description: next
            ? "New drops will land in your library."
            : "You can follow again anytime.",
          accent: next ? "lime" : "violet",
        });
      }}
      aria-pressed={following}
      className={buttonStyles({
        variant: variant ?? (following ? "outline" : "primary"),
        size,
        className: cn("group", className),
      })}
    >
      {following ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Plus className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
      )}
      {following ? "Following" : "Follow"}
    </button>
  );
}
