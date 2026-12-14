import type { ReactNode } from "react";

/** Route transition handled entirely by CSS — no client JS. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-fade-up">{children}</div>;
}
