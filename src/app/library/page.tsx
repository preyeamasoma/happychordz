import type { Metadata } from "next";
import { LibraryView } from "@/components/library/LibraryView";

export const metadata: Metadata = {
  title: "My Library",
  description: "Everything you have saved, liked, followed and played on Happychordz.",
};

export default function LibraryPage() {
  return <LibraryView />;
}
