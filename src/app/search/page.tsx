import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchRoute } from "@/components/search/SearchRoute";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Search",
  description: "Search every track, artist, album, playlist and live room on Happychordz.",
};

export default function SearchPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Search"
        title={
          <>
            Go looking for
            <br />
            <span className="text-gradient">something.</span>
          </>
        }
        description="Type a name, a feeling or a half-remembered lyric. The whole catalogue is one search away."
        accent="#8B7CFF"
      />
      <Suspense fallback={null}>
        <SearchRoute />
      </Suspense>
    </div>
  );
}
