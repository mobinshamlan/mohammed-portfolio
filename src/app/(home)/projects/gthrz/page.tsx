import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AppTour } from "@/components/home/app-tour";
import { NextProject } from "@/components/home/next-project";
import { Tops } from "@/components/home/tops";
import { projectById } from "@/lib/projects";
import { publicUrl } from "@/lib/site";
import "../../styles/gthrz.css";

const testVersion = "https://gthrz-git-phone-release-fixes-mo-4c90.vercel.app";
const code = "https://github.com/mobinshamlan/Gthrz";
const title = "Gthrz: plan a gathering, decide who gets the address";
const description =
  "Gthrz is an app for getting people together. The host can make guests ask first, and pick when the address appears.";
const card = {
  url: "/app/gthrz-card.png",
  width: 1200,
  height: 630,
  alt: "The Gthrz app on an iPhone, over the giant word Gthrz, on the blue of its logo",
};

export const metadata: Metadata = {
  title: "Gthrz",
  description,
  openGraph: { type: "website", siteName: "Mohammed Bin Shamlan", title, description, url: "/projects/gthrz/", images: [card] },
  twitter: { card: "summary_large_image", title, description, images: [card.url] },
};

const facts = [
  {
    name: "The problem",
    text: "You send one invite, it gets passed around, and people you don’t know have your home address.",
  },
  {
    name: "What it does",
    text: "Plan a gathering, dinner, birthday, graduation, wedding or party. You can make guests ask first, and pick when the address shows: a day before, an hour before, any time. Until then the server holds back the full address and the map pin.",
  },
  {
    name: "My part",
    text: "All of it, alone: the app, the privacy rules, and the AI planner.",
  },
  {
    name: "Made with",
    text: "React Native, Expo, TypeScript, Supabase and Claude. It runs on phones and in a browser. You can try a test version; the real app isn’t public or in the app stores yet.",
  },
];

export default function GthrzPage() {
  return (
    <>
      <a href="#made" className="ms-skip">
        Skip to the short facts
      </a>
      <main>
        <AppTour>
          <h1 className="ms-sr">Gthrz</h1>
          <nav className="gz-bar" aria-label="Main">
            <Link href="/">Mohammed Bin Shamlan</Link>
            <Link href="/#gthrz">All projects</Link>
          </nav>
        </AppTour>
        <section className="gz-made" id="made" aria-label="About the app">
          <Tops title="Made" fact="alone, 2026" hint="open code" />
          <div className="ms-about">
            <div>
              <Image
                className="gz-mark"
                src={publicUrl("/images/projects/gthrz/name.svg")}
                alt="The Gthrz logo"
                width={400}
                height={400}
                unoptimized
              />
              <h3>Invite people home without giving everyone your address.</h3>
              <p className="ms-about-links">
                <a href={testVersion} target="_blank" rel="noopener">
                  Try the test version<span className="ms-sr"> (opens in a new tab)</span>
                </a>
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
    </>
  );
}
