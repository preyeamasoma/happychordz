"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/providers/ToastProvider";
import { cn } from "@/lib/utils";

export function ShareButton({
  path,
  label = "Share",
  className,
}: {
  path: string;
  label?: string;
  className?: string;
}) {
  const { pushToast } = useToast();
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        const url = `${window.location.origin}${path}`;
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          pushToast({
            title: "Link copied",
            description: "Paste it wherever your people are.",
            accent: "aqua",
          });
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          pushToast({
            title: "Could not copy",
            description: "Your browser blocked clipboard access.",
            accent: "coral",
          });
        }
      }}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border border-cream/12 px-3 text-[12px] font-semibold uppercase tracking-[0.13em] transition-colors",
        copied
          ? "border-aqua/35 bg-aqua/10 text-aqua"
          : "text-secondary hover:border-cream/25 hover:text-cream",
        className,
      )}
    >
      {copied ? <Check className="h-3 w-3" /> : <Share2 className="h-3 w-3" />}
      {copied ? "Copied" : label}
    </button>
  );
}
