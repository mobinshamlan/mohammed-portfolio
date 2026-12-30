import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Party } from "@/components/home/party";
import { BigName } from "@/components/home/stretched";
import { Tops } from "@/components/home/tops";
import { projectById } from "@/lib/projects";
import { publicUrl } from "@/lib/site";
import "../../styles/gthrz.css";

const { colour, tagline } = projectById.gthrz;
const code = "https://github.com/mobinshamlan/Gthrz";
const title = "Gthrz: plan a gathering, decide who gets the address";
const description =
  "Gthrz is an app for hosting at home. The host can make guests ask first, and pick when the address appears. Try it.";
const card = {
  // Resolved against metadataBase, which already holds the base path.
  url: "/app/share-card-gthrz.png",
  width: 1200,
  height: 630,
  alt: "The name Gthrz in giant black letters on pink, above the words: plan a gathering, decide who gets the address",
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
    <>
      <a href="#try" className="ms-skip">
        Skip to the party
      </a>
      <nav className="ms-bar" aria-label="Main">
        <Link href="/">Mohammed Bin Shamlan</Link>
        <Link href="/#gthrz">All projects</Link>
        <a href={code} target="_blank" rel="noopener">
          Code<span className="ms-sr"> (opens in a new tab)</span>
        </a>
      </nav>
      <main>
        <header className="gz-head" style={{ "--studio": colour } as CSSProperties}>
          <h1 className="ms-sr">Gthrz</h1>
          <BigName name="Gthrz" />
          <div>
            <p className="gz-say">{tagline}</p>
            <p>An invite can give away your home before you know who&rsquo;s coming. In Gthrz, you can make guests ask first.</p>
          </div>
        </header>
        <Party />
        <section className="gz-app" id="app">
          <Tops title="The app" fact="on a phone" hint="real screens" />
          <ul>
            {screens.map(({ file, name, alt }) => (
              <li key={file}>
                <p>{name}</p>
                <Image src={publicUrl(`/images/projects/gthrz/${file}.webp`)} alt={alt} width={455} height={952} unoptimized />
              </li>
            ))}
          </ul>
        </section>
        <section className="gz-made" id="made" style={{ "--studio": colour } as CSSProperties}>
          <h2>Made by me, alone, in 2026.</h2>
          <dl>
            <div>
              <dt>Really hidden</dt>
              <dd>
                The server holds back the full address and the map pin until the host&rsquo;s rules allow it.{" "}
                <a href={`${code}/blob/main/supabase/tests/event_privacy_rls.test.sql`} target="_blank" rel="noopener">
                  Tests check it<span className="ms-sr"> (opens in a new tab)</span>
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
              <dd>React Native, Expo, TypeScript and Supabase. It isn&rsquo;t in the app stores yet.</dd>
            </div>
          </dl>
          <p className="gz-on" data-lit="">
            <Link className="ms-shoe" href="/#amanah">
              Next: Amanah
            </Link>
            <Link className="ms-plain" href="/#work">
              All projects
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
