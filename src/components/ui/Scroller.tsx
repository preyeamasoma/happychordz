"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Scroller({
  children,
  className,
  trackClassName,
}: {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    setEdges({
      left: node.scrollLeft > 8,
      right: node.scrollLeft < max - 8,
    });
  }, []);

  useEffect(() => {
    measure();
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    node.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", measure);
    };
  }, [measure]);

  const scroll = (direction: number) => {
    const node = ref.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * 0.78, behavior: "smooth" });
  };

  return (
    <div className={cn("group/scroller relative", className)}>
      <div
        ref={ref}
        className={cn(
          "hide-scrollbar drag-scroll flex gap-4 overflow-x-auto scroll-pl-6 pb-1",
          trackClassName,
        )}
      >
        {children}
      </div>

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-gradient-to-l from-ink to-transparent transition-opacity duration-300 md:block",
          edges.right ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 hidden w-12 bg-gradient-to-r from-ink to-transparent transition-opacity duration-300 md:block",
          edges.left ? "opacity-100" : "opacity-0",
        )}
      />

      {(["left", "right"] as const).map((side) => {
        const enabled = edges[side];
        return (
          <button
            key={side}
            type="button"
            aria-label={side === "left" ? "Scroll left" : "Scroll right"}
            onClick={() => scroll(side === "left" ? -1 : 1)}
            className={cn(
              "absolute top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-cream/12 bg-ink-950/85 text-cream/80 shadow-lift backdrop-blur-md transition-all duration-300 hover:border-cream/30 hover:text-cream md:flex",
              side === "left" ? "-left-3" : "-right-3",
              enabled
                ? "pointer-events-auto opacity-0 group-hover/scroller:opacity-100"
                : "pointer-events-none opacity-0",
            )}
          >
            {side === "left" ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        );
      })}
    </div>
  );
}
