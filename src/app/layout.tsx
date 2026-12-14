import type { Metadata, Viewport } from "next";
import { BioRhyme, Peralta } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { AppShell } from "@/components/shell/AppShell";

const biorhyme = BioRhyme({
  subsets: ["latin"],
  variable: "--font-biorhyme",
  display: "swap",
  weight: ["300", "400", "700", "800"],
  fallback: ["Georgia", "serif"],
});

const peralta = Peralta({
  subsets: ["latin"],
  variable: "--font-peralta",
  display: "swap",
  weight: ["400"],
  fallback: ["Georgia", "serif"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://happychordz.fm"),
  title: {
    default: "Happychordz — Feel the music. Live the moment.",
    template: "%s · Happychordz",
  },
  description:
    "Happychordz is a social-first music press and listening room. Discover new sounds, match your mood, and listen together in live vibe rooms.",
  applicationName: "Happychordz",
  keywords: ["music", "streaming", "afro-fusion", "discovery", "vibe rooms", "playlists"],
  authors: [{ name: "Happychordz" }],
  openGraph: {
    title: "Happychordz — Feel the music. Live the moment.",
    description:
      "A social-first music press and listening room. Discover new sounds, match your mood, and listen together in live vibe rooms.",
    siteName: "Happychordz",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Happychordz — Feel the music. Live the moment.",
    description: "Premium music discovery, made social.",
  },
};

export const viewport: Viewport = {
  themeColor: "#F4F0EB",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${biorhyme.variable} ${peralta.variable} overflow-x-clip`}
    >
      <body className="min-h-dvh bg-ink font-sans text-cream antialiased">
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
