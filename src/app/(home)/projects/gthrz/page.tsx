import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { VT323 } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { OldPhone } from "@/components/home/old-phone";
import { BigName } from "@/components/home/stretched";
import { projectById } from "@/lib/projects";
import { publicUrl } from "@/lib/site";
import "../../styles/gthrz.css";

// The letters on the old phone's screen.
const dots = VT323({ subsets: ["latin"], weight: "400", variable: "--font-dots", display: "swap" });

const next = projectById.amanah;
const code = "https://github.com/mobinshamlan/Gthrz";
const title = "Gthrz: plan a gathering, decide who gets the address";
const description =
  "Gthrz is an app for hosting at home. The host can make guests ask first, and pick when the address appears. Try it.";
const card = {
  // Resolved against metadataBase, which already holds the base path.
  url: "/app/share-card-gthrz.png",
  width: 1200,
  height: 630,
  alt: "An old mobile phone in a cowhide cover on pink, with one new message, beside the name Gthrz in giant letters",
};

export const metadata: Metadata = {
  title: "Gthrz",
  description,
  openGraph: { type: "website", siteName: "Mohammed Bin Shamlan", title, description, url: "/projects/gthrz/", images: [card] },
  twitter: { card: "summary_large_image", title, description, images: [card.url] },
};

const screens = [
  { file: "home", name: "Your parties", alt: "The home screen: a Create Event button, then the next party, House Party." },
  { file: "create-event-settings", name: "Your rules", alt: "The host's settings: when guests see the address, who sees it, and whether guest names and photos show." },
  { file: "event-details", name: "What a guest sees", alt: "Pizza Night as a guest sees it: location revealed 2 hours before, and who else is going." },
  { file: "event-details2", name: "Who brings what", alt: "Further down Pizza Night: the films, and a list of food, with a Claim button beside what nobody has taken." },
];

export default function GthrzPage() {
  return (
    <div className={dots.variable}>
      <a href="#made" className="ms-skip">
        Skip to how it was made
      </a>
      <main>
        <header className="gz-top">
          <h1 className="ms-sr">Gthrz</h1>
          <nav className="gz-nav" aria-label="Main">
            <Link href="/">Mohammed Bin Shamlan</Link>
            <Link href="/#gthrz">All projects</Link>
          </nav>
          <OldPhone />
        </header>
        <section className="gz-made" id="made">
          <h2>I made all of it, alone, in 2026.</h2>
          <dl>
            <div>
              <dt>Hidden for real</dt>
              <dd>
                The server holds back the full address and the map pin until the host&rsquo;s rules allow it.{" "}
                <a href={`${code}/blob/main/supabase/tests/event_privacy_rls.test.sql`} target="_blank" rel="noopener">
                  Tests check&nbsp;it<span className="ms-sr"> (opens in a new tab)</span>
                </a>
                .
              </dd>
            </div>
            <div>
              <dt>Smart Planner</dt>
              <dd>Describe the party in one sentence and AI suggests the details. Nothing changes until you tap it.</dd>
            </div>
            <div>
              <dt>Made with</dt>
              <dd>
                React Native, Expo, TypeScript and Supabase. It isn&rsquo;t in the app stores yet, but{" "}
                <a href={code} target="_blank" rel="noopener">
                  the code is open<span className="ms-sr"> (opens in a new tab)</span>
                </a>
                .
              </dd>
            </div>
          </dl>
          <details>
            <summary>See the real app</summary>
            <ul>
              {screens.map(({ file, name, alt }) => (
                <li key={file}>
                  <p>{name}</p>
                  <Image src={publicUrl(`/images/projects/gthrz/${file}.webp`)} alt={alt} width={455} height={952} unoptimized />
                </li>
              ))}
            </ul>
          </details>
        </section>
        <Link className="gz-next" href={`/#${next.id}`} style={{ "--studio": next.colour } as CSSProperties}>
          <span>Next project: {next.tagline}</span>
          <BigName name={next.name} />
          <span className="ms-sr">{next.name}</span>
        </Link>
      </main>
    </div>
  );
}
