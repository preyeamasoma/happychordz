"use client";

import { Check } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Toast = {
  id: number;
  title: string;
  description?: string;
  accent?: "lime" | "coral" | "violet" | "aqua" | "gold";
};

type ToastContextValue = {
  pushToast: (toast: Omit<Toast, "id">) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

const accentMap = {
  lime: { dot: "bg-lime", text: "text-leaf", border: "border-leaf/40" },
  coral: { dot: "bg-rose", text: "text-coral", border: "border-rose/45" },
  violet: { dot: "bg-clay", text: "text-clay", border: "border-clay/40" },
  aqua: { dot: "bg-leaf", text: "text-leaf", border: "border-leaf/40" },
  gold: { dot: "bg-gold", text: "text-gold", border: "border-gold/40" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const pushToast = useCallback((toast: Omit<Toast, "id">) => {
    counter.current += 1;
    const id = counter.current;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-h)+var(--player-h)+1.5rem)] z-[90] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6 lg:bottom-[calc(var(--player-h)+1.75rem)]"
      >
        {toasts.map((toast) => {
          const accent = accentMap[toast.accent ?? "lime"];
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-[8px] border-2 bg-paper px-4 py-3 shadow-[5px_5px_0_-1px_rgba(36,26,27,0.22)] ${accent.border}`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border ${accent.border} bg-espresso/[0.03]`}
              >
                <Check className={`h-3.5 w-3.5 ${accent.text}`} strokeWidth={2.8} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold leading-snug text-cream">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 truncate text-[11.5px] text-cream/55">{toast.description}</p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
