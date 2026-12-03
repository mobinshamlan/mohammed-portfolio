import type { Metadata, Viewport } from "next";
import { Kufam, Vazirmatn } from "next/font/google";
import { GthrzBuilt } from "@/components/portfolio/gthrz-page/built";
import { GthrzEnding } from "@/components/portfolio/gthrz-page/ending";
import { GthrzHero } from "@/components/portfolio/gthrz-page/hero";
import { GthrzHow } from "@/components/portfolio/gthrz-page/how";
import { GthrzPlanner } from "@/components/portfolio/gthrz-page/planner";
import { GthrzTry } from "@/components/portfolio/gthrz-page/try";
import { GthrzFooter, GthrzNav } from "@/components/portfolio/gthrz-page/nav";
import { MotionRoot } from "@/components/portfolio/reveal";
import { themeScript } from "@/components/portfolio/gthrz-page/theme-script";
import "./tokens.css";
import "./gthrz.css";
import "./how.css";
import "./planner.css";
import "./try.css";

// Kufam for headings, Vazirmatn for text; both carry Arabic and Latin.
const display = Kufam({
  subsets: ["arabic", "latin"],
  variable: "--font-kufam",
  display: "swap",
});

const text = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazirmatn",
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
    // The saved theme lands on this element before React hydrates it.
    <div className={`gzp-root ${display.variable} ${text.variable}`} suppressHydrationWarning>
      {/* Sets the saved theme before the page paints, so it never flashes. */}
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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
