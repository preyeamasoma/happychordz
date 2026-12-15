"use client";

import { Heart } from "lucide-react";
import { useLibrary } from "@/components/providers/LibraryProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { cn } from "@/lib/utils";

export function LikeButton({
  trackId,
  title,
  size = "sm",
  className,
  notify = true,
}: {
  trackId: string;
  title?: string;
  size?: "sm" | "md";
  className?: string;
  notify?: boolean;
}) {
  const { isLiked, toggleLike } = useLibrary();
  const { pushToast } = useToast();
  const liked = isLiked(trackId);

  return (
    <button
      type="button"
      aria-label={liked ? "Remove from liked songs" : "Save to liked songs"}
      aria-pressed={liked}
      onClick={(event) => {
        event.stopPropagation();
        const next = toggleLike(trackId);
        if (notify) {
          pushToast({
            title: next ? "Saved to Liked Songs" : "Removed from Liked Songs",
            description: title,
            accent: next ? "coral" : "lime",
          });
        }
      }}
      className={cn(
        "press inline-flex items-center justify-center rounded-full",
        size === "sm" ? "h-8 w-8" : "h-10 w-10",
        liked ? "text-coral" : "text-secondary hover:text-cream",
        className,
      )}
    >
      <Heart
        className={cn(
          size === "sm" ? "h-4 w-4" : "h-5 w-5",
          "transition-transform duration-300",
          liked ? "scale-110" : "scale-100",
        )}
        fill={liked ? "currentColor" : "none"}
        strokeWidth={liked ? 1.5 : 1.8}
      />
    </button>
  );
}
