import type { Metadata, Viewport } from "next";
import { Martian_Mono, Mona_Sans } from "next/font/google";
import { GthrzBuilt } from "@/components/portfolio/gthrz-page/built";
import { GthrzEnding } from "@/components/portfolio/gthrz-page/ending";
import { GthrzHero } from "@/components/portfolio/gthrz-page/hero";
import { GthrzHow } from "@/components/portfolio/gthrz-page/how";
import { GthrzPlanner } from "@/components/portfolio/gthrz-page/planner";
import { GthrzTry } from "@/components/portfolio/gthrz-page/try";
import { GthrzFooter, GthrzNav } from "@/components/portfolio/gthrz-page/nav";
import { MotionRoot } from "@/components/portfolio/reveal";
import "./tokens.css";
import "./gthrz.css";
import "./how.css";
import "./planner.css";
import "./try.css";

// Mona Sans for headings and text (headings run wider), Martian Mono for
// times and counts. Both are variable in weight and width.
const text = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
  display: "swap",
});

const mono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
  display: "swap",
});

const description =
  "Gthrz, a React Native app for hosting gatherings: guests ask to join, and the host decides who sees the address and when. Try the host's side on sample data.";

export const metadata: Metadata = {
  title: "Gthrz",
  description,
  // Shared links (LinkedIn, messages) show Gthrz, not the portfolio's card.
  openGraph: {
    type: "website",
    siteName: "Gthrz",
    title: "Gthrz: host a gathering, decide who gets the address",
    description,
    url: "/projects/gthrz/",
    images: [
      {
        url: "/images/projects/gthrz/share-card.png",
        width: 1200,
        height: 630,
        alt: "The Gthrz logo and the app's event screen, with guest approval, timed address reveal and AI planner.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gthrz: host a gathering, decide who gets the address",
    description,
    images: ["/images/projects/gthrz/share-card.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#141216",
};

export default function GthrzPage() {
  return (
    <div className={`gzp-root ${text.variable} ${mono.variable}`}>
      <a href="#case" className="vb-skip">
        Skip to content
      </a>
      <MotionRoot />
      <GthrzNav />
      <main id="case" className="gzp" tabIndex={-1}>
        <GthrzHero />
        <GthrzHow />
        <GthrzTry />
        <GthrzPlanner />
        <GthrzBuilt />
        <GthrzEnding />
      </main>
      <GthrzFooter />
    </div>
  );
}
