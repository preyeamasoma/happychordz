import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ListMusic, Play, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Scroller } from "@/components/ui/Scroller";
import { PlayCollectionButton } from "@/components/ui/PlayCollectionButton";
import { SavePlaylistButton } from "@/components/ui/SavePlaylistButton";
import { PlaylistCard, PlaylistTile } from "@/components/cards/PlaylistCard";
import { MoodTile } from "@/components/cards/GenreCard";
import { CoverArt, Vinyl } from "@/components/art/CoverArt";
import { TrackList } from "@/components/cards/TrackRow";
import {
  formatCount,
  getPlaylist,
  moods,
  playlistTracks,
  playlists,
  totalRuntime,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Playlists",
  description: "Hand-built mixes for specific hours, moods and rooms — curated by Happychordz and friends.",
};

export default function PlaylistsPage() {
  const feature = getPlaylist("midnight-lagos")!;
  const featureTracks = playlistTracks(feature);
  const opener = featureTracks[0];

  return (
    <div className="space-y-12">
      <PageHeader
        eyebrow="Playlists"
        title={
          <>
            Built for
            <br />
            <span className="text-gradient">a specific hour.</span>
          </>
        }
        description="Not an algorithm guessing. A person, a feeling, and a stack of records that belong together."
        accent="#FF6B9D"
        aside={
          <div className="flex items-center gap-2 rounded-full border border-cream/10 bg-cream/[0.03] px-4 py-2 text-[12px] text-secondary">
            <ListMusic className="h-3.5 w-3.5 text-pink" />
            {playlists.length} mixes · updated weekly
          </div>
        }
      />

      <section
        className="on-dark relative overflow-hidden rounded-hero border border-cream/10"
        style={{
          background:
            "radial-gradient(90% 130% at 92% -10%, rgba(255,200,87,0.18), transparent 55%), radial-gradient(70% 100% at 0% 110%, rgba(255,107,157,0.14), transparent 55%), #1D1320",
        }}
      >
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.13] mix-blend-overlay" />
        <div className="relative grid items-center gap-8 p-6 sm:p-9 lg:grid-cols-[0.82fr_1.18fr] lg:p-11">
          <div className="relative mx-auto w-full max-w-[340px]">
            <div className="absolute inset-8 rounded-full bg-gold/20 blur-[60px]" aria-hidden="true" />
            <div className="relative -rotate-2 overflow-hidden rounded-[26px] shadow-sleeve transition-transform duration-700 hover:rotate-0">
              <div className="aspect-square">
                <CoverArt theme={feature.theme} title={feature.title} seed={feature.id} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-cream/20 bg-ink-950/45 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-cream/75 backdrop-blur-md">
                {feature.tag}
              </span>
            </div>
            <Vinyl theme={feature.theme} className="absolute -bottom-4 -right-10 z-0 w-[38%] opacity-90" />
          </div>

          <div>
            <p className="eyebrow flex items-center gap-2 text-gold">
              <span className="h-1 w-1 rounded-full bg-gold" />
              Playlist of the week
            </p>
            <h2 className="mt-3 font-display text-[clamp(38px,5.6vw,66px)] font-bold leading-[0.92] tracking-tightest text-cream">
              {feature.title}
            </h2>
            <p className="mt-4 max-w-[480px] text-[13.5px] leading-relaxed text-secondary">
              {feature.subtitle} Curated by {feature.curator}.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-secondary">
              <span>{featureTracks.length} tracks</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{totalRuntime(featureTracks)}</span>
              <span className="h-3 w-px bg-cream/15" />
              <span>{formatCount(feature.saves)} saves</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <PlayCollectionButton
                tracks={featureTracks}
                label="Play the mix"
                playingLabel="Pause the mix"
                variant="cream"
                size="lg"
              />
              <SavePlaylistButton playlistId={feature.id} variant="cream" />
              <Link
                href={`/playlists/${feature.id}`}
                className="inline-flex h-11 items-center gap-1.5 px-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
              >
                Open tracklist
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            {opener ? (
              <div className="mt-7 flex items-center gap-3 border-t border-cream/10 pt-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream/[0.06] text-secondary">
                  <Play className="h-3 w-3 translate-x-[1px]" fill="currentColor" strokeWidth={0} />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] uppercase tracking-[0.16em] text-secondary">Starts with</p>
                  <p className="truncate text-[12.5px] text-cream/70">
                    {opener.title}
                    <span className="text-secondary"> · track 01</span>
                  </p>
                </div>
                <span className="ml-auto shrink-0 text-[12px] tabular-nums text-secondary">
                  {opener.year}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="The collection"
          title="All mixes"
          description="Eight doorways into the catalogue."
          accent="#FF6B9D"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
          {playlists.map((playlist) => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          eyebrow="Mood"
          title="Start with a feeling"
          description="Every mix below is a shortcut to somewhere specific."
          accent="#8B7CFF"
          href="/moodmatch"
          actionLabel="Open MoodMatch"
        />
        <Scroller trackClassName="gap-3.5">
          {moods.map((mood) => (
            <MoodTile key={mood.id} mood={mood} className="w-[244px] shrink-0 sm:w-[262px]" />
          ))}
        </Scroller>
      </section>

      <section className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <SectionHeader
            eyebrow="Also worth your time"
            title="Crate dug"
            description="Three records the curators keep coming back to."
            accent="#FFC857"
            href="/explore?view=new"
            actionLabel="See new releases"
          />
          <div className="space-y-2.5">
            {playlists.slice(3, 6).map((playlist) => (
              <PlaylistTile key={playlist.id} playlist={playlist} />
            ))}
          </div>
        </div>
        <div>
          <SectionHeader
            eyebrow="In rotation"
            title="What a Happychordz mix sounds like"
            accent="#35D6C5"
          />
          <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
            <TrackList list={featureTracks} header={false} showAlbum />
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-hero border border-cream/10 bg-ink-950 px-6 py-10 text-center sm:px-10">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 100% at 50% 0%, rgba(255,107,157,0.16), transparent 65%), radial-gradient(40% 80% at 100% 100%, rgba(139,124,255,0.14), transparent 60%)",
          }}
        />
        <div className="relative">
          <Sparkles className="mx-auto h-4 w-4 text-pink" />
          <h2 className="mx-auto mt-3 max-w-lg font-display text-[28px] font-semibold leading-tight tracking-tightest text-cream sm:text-[36px]">
            Want a mix built around your strange, specific taste?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-secondary">
            MoodMatch scores every track against the feeling you pick, then hands you a running
            order. No black box.
          </p>
          <Link
            href="/moodmatch"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-cream px-5 text-sm font-semibold text-ink-950 transition-colors hover:bg-lime"
          >
            <Sparkles className="h-4 w-4" />
            Build my mix
          </Link>
        </div>
      </section>
    </div>
  );
}
