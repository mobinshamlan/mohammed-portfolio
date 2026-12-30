import type { Metadata } from "next";
import { VT323 } from "next/font/google";
import Link from "next/link";
import { NextProject } from "@/components/home/next-project";
import { OldPhone } from "@/components/home/old-phone";
import { Tops } from "@/components/home/tops";
import { projectById } from "@/lib/projects";
import "../../styles/gthrz.css";

// The letters on the old phone's screen.
const dots = VT323({ subsets: ["latin"], weight: "400", variable: "--font-dots", display: "swap" });

const code = "https://github.com/mobinshamlan/Gthrz";
const title = "Gthrz: plan a gathering, decide who gets the address";
const description =
  "Gthrz is an app for hosting at home. The host can make guests ask first, and pick when the address appears. Try it.";
const card = {
  // Resolved against metadataBase, which already holds the base path.
  url: "/app/share-card-gthrz.png",
  width: 1200,
  height: 630,
  alt: "An old mobile phone in a cowhide cover with a message from Sara, between the giant words Gthrz and Where is it?",
};

export const metadata: Metadata = {
  title: "Gthrz",
  description,
  openGraph: { type: "website", siteName: "Mohammed Bin Shamlan", title, description, url: "/projects/gthrz/", images: [card] },
  twitter: { card: "summary_large_image", title, description, images: [card.url] },
};

const facts = [
  {
    name: "Your rules",
    text: "Asking first and the timed address are the host’s choices. With both on, a guest you turn down never gets the address.",
  },
  {
    name: "Hidden for real",
    text: "The server holds back the full address and the map pin until the host’s rules allow it.",
  },
  {
    name: "Smart Planner",
    text: "Describe the party in one sentence and AI suggests the details. Nothing changes until you tap it.",
  },
  {
    name: "Made with",
    text: "React Native, Expo, TypeScript and Supabase. It isn’t in the app stores yet.",
  },
];

export default function GthrzPage() {
  return (
    <div className={dots.variable}>
      <a href="#made" className="ms-skip">
        Skip to how it was made
      </a>
      <main>
        <OldPhone>
          <h1 className="ms-sr">Gthrz</h1>
          <nav className="gz-bar" aria-label="Main">
            <Link href="/">Mohammed Bin Shamlan</Link>
            <Link href="/#gthrz">All projects</Link>
          </nav>
        </OldPhone>
        <section className="gz-made" id="made" aria-label="How it was made">
          <Tops title="Made" fact="alone, 2026" hint="open code" />
          <div className="ms-about">
            <div>
              <h3>I made all of it: the app, the privacy rules and the AI planner.</h3>
              <p className="ms-about-links">
                <a href={code} target="_blank" rel="noopener">
                  Code<span className="ms-sr"> (opens in a new tab)</span>
                </a>
                <a href={`${code}/blob/main/supabase/tests/event_privacy_rls.test.sql`} target="_blank" rel="noopener">
                  The privacy tests<span className="ms-sr"> (opens in a new tab)</span>
                </a>
              </p>
            </div>
            <dl>
              {facts.map(({ name, text }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <NextProject project={projectById.amanah} />
      </main>
    </div>
  );
}
