import Link from "next/link";
import { ArrowUpRight, Play, Sparkles } from "lucide-react";
import { Greeting } from "@/components/home/Greeting";
import { FeaturedHero } from "@/components/home/FeaturedHero";
import { ContinueListening } from "@/components/home/ContinueListening";
import { RadarCard } from "@/components/home/RadarCard";
import { AfricaFeature } from "@/components/home/AfricaFeature";
import { SurpriseMe } from "@/components/home/SurpriseMe";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Scroller } from "@/components/ui/Scroller";
import { Reveal } from "@/components/ui/Reveal";
import { TrackRow } from "@/components/cards/TrackRow";
import { AlbumCard } from "@/components/cards/AlbumCard";
import { ArtistCard } from "@/components/cards/ArtistCard";
import { MoodTile } from "@/components/cards/GenreCard";
import { PlaylistTile } from "@/components/cards/PlaylistCard";
import {
  genres,
  moods,
  newReleases,
  playlists,
  popularArtists,
  trendingTracks,
} from "@/lib/data";

export default function HomePage() {
  return (
    <div className="space-y-12 sm:space-y-14 lg:space-y-16">
      <Greeting />
      <FeaturedHero />

      <ContinueListening />

      <Reveal>
        <section className="grid gap-7 xl:grid-cols-[1.45fr_1fr]">
          <div className="min-w-0">
            <SectionHeader
              eyebrow="Right now"
              title="Trending in your orbit"
              description="What your corner of Happychordz has on repeat."
              accent="#FF6B6B"
              href="/explore?view=charts"
            />
            <div className="rounded-panel border border-cream/[0.07] bg-cream/[0.015] p-1.5 sm:p-2">
              {trendingTracks.slice(0, 6).map((track, index) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  position={index + 1}
                  list={trendingTracks}
                  showAlbum={false}
                  showGenre
                  showPlays
                />
              ))}
            </div>
            <Link
              href="/explore?view=charts"
              className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-secondary transition-colors hover:text-cream"
            >
              Full chart
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <RadarCard />
        </section>
      </Reveal>

      <Reveal>
        <section>
          <SectionHeader
            eyebrow="Mood"
            title="What does today sound like?"
            description="Eight feelings, eight mixes. MoodMatch builds the rest."
            accent="#8B7CFF"
            href="/moodmatch"
            actionLabel="Open MoodMatch"
          />
          <Scroller trackClassName="gap-3.5">
            {moods.map((mood) => (
              <MoodTile
                key={mood.id}
                mood={mood}
                className="w-[244px] shrink-0 sm:w-[262px]"
              />
            ))}
          </Scroller>
        </section>
      </Reveal>

      <Reveal>
        <AfricaFeature />
      </Reveal>

      <Reveal>
        <section>
          <SectionHeader
            eyebrow="Fresh out"
            title="New releases"
            description="Records that landed this week, sleeves and all."
            accent="#C4F36B"
            href="/explore?view=new"
          />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {newReleases.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section>
          <SectionHeader
            eyebrow="People"
            title="Artists to keep close"
            description="The voices shaping the next twelve months."
            accent="#35D6C5"
            href="/artists"
          />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-8">
            {popularArtists.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} align="center" />
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="grid gap-8 lg:grid-cols-[1.18fr_0.82fr]">
          <div className="min-w-0">
            <SectionHeader
              eyebrow="Curated"
              title="Recommended playlists"
              description="Hand-built for a specific hour, not an algorithm."
              accent="#FF6B9D"
              href="/playlists"
            />
            <div className="grid gap-2.5 sm:grid-cols-2">
              {playlists.slice(0, 4).map((playlist) => (
                <PlaylistTile key={playlist.id} playlist={playlist} />
              ))}
            </div>
          </div>

          <div>
            <SectionHeader
              eyebrow="Genres"
              title="Go down a rabbit hole"
              accent="#FFC857"
              href="/explore"
              actionLabel="All genres"
            />
            <div className="rounded-panel border border-cream/[0.08] bg-cream/[0.02] p-4">
              <div>
                {genres.slice(0, 7).map((genre) => (
                  <Link
                    key={genre.slug}
                    href={`/explore?genre=${genre.slug}`}
                    className="group flex items-center justify-between border-b border-cream/[0.055] py-2.5 last:border-0"
                  >
                    <span className="flex items-center gap-2.5 text-[13px] text-cream/65 transition-colors group-hover:text-cream">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: genre.theme.a }}
                      />
                      {genre.name}
                    </span>
                    <span className="flex items-center gap-2 text-[12px] tabular-nums text-secondary">
                      {genre.count}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </span>
                  </Link>
                ))}
              </div>
              <SurpriseMe />
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="relative overflow-hidden rounded-hero border border-cream/10 bg-ink-950 px-5 py-14 text-center sm:px-10 sm:py-20">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(60% 90% at 20% 0%, rgba(139,124,255,0.18), transparent 60%), radial-gradient(50% 80% at 85% 100%, rgba(255,107,157,0.16), transparent 60%), radial-gradient(40% 60% at 50% 50%, rgba(196,243,107,0.07), transparent 70%)",
            }}
          />
          <div className="pointer-events-none absolute inset-0 grain opacity-[0.12] mix-blend-overlay" />
          <div className="relative">
            <p className="eyebrow flex items-center justify-center gap-2 text-secondary">
              <Sparkles className="h-3 w-3 text-violet" />
              Premium music discovery
            </p>
            <h2 className="mx-auto mt-5 max-w-3xl font-display text-[clamp(38px,6vw,72px)] font-bold leading-[0.94] tracking-tightest">
              Feel the music.
              <br />
              <span className="text-gradient">Live the moment.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[13.5px] leading-relaxed text-secondary">
              A social-first listening experience built for people who care what a record looks
              like as much as how it sounds.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              <Link href="/explore" className="inline-flex h-11 items-center gap-2 rounded-full bg-cream px-5 text-sm font-semibold text-ink-950 transition-colors hover:bg-lime">
                <Play className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
                Explore the catalogue
              </Link>
              <Link
                href="/social"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-cream/15 px-5 text-sm font-medium text-cream/80 transition-colors hover:border-cream/30 hover:text-cream"
              >
                Join a vibe room
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-10 text-[12px] uppercase tracking-[0.24em] text-secondary">
              Demo catalogue · original generative artwork · original audio
            </p>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
