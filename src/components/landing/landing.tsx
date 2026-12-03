"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { publicUrl } from "@/lib/site";

type Side = "a" | "b";

type Shot = { src: string; width: number; height: number };

type Version = {
  side: Side;
  href: string;
  name: string;
  title: string;
  blurb: string;
  alt: string;
  desktop: Shot;
  mobile: Shot;
};

const versions: Version[] = [
  {
    side: "a",
    href: "/version-a",
    name: "Version A",
    title: "First draft",
    blurb: "The result of one simple prompt, kept exactly as it came out.",
    alt: "Version A homepage with a text-led introduction on a deep blue background.",
    desktop: {
      src: publicUrl("/images/landing/a-desktop.webp"),
      width: 800,
      height: 2138,
    },
    mobile: {
      src: publicUrl("/images/landing/a-mobile.webp"),
      width: 300,
      height: 3275,
    },
  },
  {
    side: "b",
    href: "/",
    name: "Version B",
    title: "Current portfolio",
    blurb:
      "Built with structured prompts, a clear design direction and browser reviews.",
    alt: "Current portfolio homepage with a bold title and a graduation portrait.",
    desktop: {
      src: publicUrl("/images/landing/b-desktop.webp"),
      width: 800,
      height: 5484,
    },
    mobile: {
      src: publicUrl("/images/landing/b-mobile.webp"),
      width: 300,
      height: 11074,
    },
  },
];

type Vars = CSSProperties & Record<`--${string}`, string | number>;

type Leaving = {
  side: Side;
  href: string;
  src: string;
  style: Vars;
};

const desktopMotion =
  "(min-width: 760px) and (hover: hover) and (prefers-reduced-motion: no-preference)";

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      className="vl-arrow"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 8h8.75M8.5 4.25 12.25 8 8.5 11.75" />
    </svg>
  );
}

function Showcase({
  version,
  onOpen,
}: {
  version: Version;
  onOpen: (event: MouseEvent<HTMLAnchorElement>, version: Version) => void;
}) {
  const { side } = version;

  function scrub(event: PointerEvent<HTMLSpanElement>) {
    if (
      event.pointerType !== "mouse" ||
      !window.matchMedia(desktopMotion).matches
    ) {
      return;
    }
    const view = event.currentTarget;
    const { top, height } = view.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (event.clientY - top) / height));
    view.style.setProperty("--scrub", progress.toFixed(4));
  }

  return (
    <article className={`vl-cell vl-cell-${side}`}>
      <Link
        href={version.href}
        prefetch={false}
        className="vl-win"
        aria-labelledby={`vl-open-${side} vl-title-${side}`}
        aria-describedby={`vl-caption-${side}`}
        onClick={(event) => onOpen(event, version)}
      >
        <div className="vl-win-bar">
          <h2 className="vl-win-title" id={`vl-title-${side}`}>
            <span className="vl-win-version">{version.name}</span>
            <span>{version.title}</span>
          </h2>
          <span className="vl-win-action" id={`vl-open-${side}`}>
            Open <Arrow />
          </span>
        </div>
        <span
          className="vl-win-view"
          onPointerMove={scrub}
          onPointerLeave={(event) =>
            event.currentTarget.style.removeProperty("--scrub")
          }
        >
          <picture>
            <source
              media="(width < 760px)"
              srcSet={version.mobile.src}
              width={version.mobile.width}
              height={version.mobile.height}
            />
            <img
              src={version.desktop.src}
              alt={version.alt}
              width={version.desktop.width}
              height={version.desktop.height}
              className="vl-shot"
              decoding="async"
            />
          </picture>
        </span>
      </Link>
      <p className="vl-label-blurb" id={`vl-caption-${side}`}>
        {version.blurb}
      </p>
    </article>
  );
}

const milestones = [
  {
    title: "The design brief",
    text: "The palette, type and editorial direction were set before building.",
  },
  {
    title: "Selected work",
    text: "An index to scan the projects and a stage to explore them.",
  },
  {
    title: "Case studies",
    text: "Each product has its own screens, the decision that shaped it, and working links.",
  },
  {
    title: "Visual direction",
    text: "A desert-night palette, Arabic names set right to left, and seven projects told as stories.",
  },
  {
    title: "The education route",
    text: "A journey from Saudi Arabia to Brighton, London and back home.",
  },
  {
    title: "The details",
    text: "Evidence for skills, certificates shown as documents, and a contact form with clear states.",
  },
];

function Evolution() {
  const track = useRef<HTMLOListElement>(null);
  const [seen, setSeen] = useState<boolean>();

  useEffect(() => {
    const node = track.current;
    if (
      !node ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      node.getBoundingClientRect().top < window.innerHeight
    ) {
      return;
    }

    setSeen(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="vl-ev" aria-labelledby="vl-ev-title">
      <div className="vl-frame vl-ev-inner">
        <div>
          <h2 id="vl-ev-title" className="vl-ev-title">
            <span>One prompt.</span>
            <span>Then a process.</span>
          </h2>
          <div className="vl-lane vl-lane-a">
            <h3 className="vl-lane-title">
              <span>Version A</span> One pass
            </h3>
            <p>
              A single pass produced About, Education, Skills, Projects,
              Interests and Contact.
            </p>
          </div>
        </div>

        <div className="vl-lane vl-lane-b">
          <h3 className="vl-lane-title">
            <span>Version B</span> Build and review
          </h3>
          <p>
            Each round followed the same loop. Propose a direction, approve it,
            build it, then check the result in the browser.
          </p>
          <ol ref={track} className="vl-track" role="list" data-seen={seen}>
            {milestones.map((item, index) => (
              <li
                key={item.title}
                className="vl-step"
                style={{ "--step": index } as Vars}
              >
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Landing() {
  const router = useRouter();
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const leavingHref = leaving?.href;

  // Coming back from the browser history can restore this page with the curtain still up.
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setLeaving(null);
      }
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  useEffect(() => {
    if (!leavingHref) {
      return;
    }
    const timer = window.setTimeout(() => router.push(leavingHref), 480);
    return () => window.clearTimeout(timer);
  }, [leavingHref, router]);

  function open(event: MouseEvent<HTMLAnchorElement>, version: Version) {
    const modified =
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.detail === 0 ||
      event.button !== 0;
    if (modified || !window.matchMedia(desktopMotion).matches) {
      return;
    }
    const node = event.currentTarget;
    const view = node.querySelector<HTMLElement>(".vl-win-view");
    const shot = node.querySelector<HTMLImageElement>(".vl-shot");
    if (!view || !shot?.naturalWidth) {
      return;
    }

    event.preventDefault();
    const frame = view.getBoundingClientRect();
    const image = shot.getBoundingClientRect();
    setLeaving({
      side: version.side,
      href: version.href,
      src: shot.currentSrc,
      style: {
        "--cl": `${frame.left}px`,
        "--ct": `${frame.top}px`,
        "--cr": `${window.innerWidth - frame.right}px`,
        "--cb": `${window.innerHeight - frame.bottom}px`,
        "--il": `${image.left}px`,
        "--it": `${image.top}px`,
        "--is": image.width / window.innerWidth,
      },
    });
  }

  return (
    <>
      <a href="#experiment" className="vl-skip">
        Skip to the experiment
      </a>
      <header className="vl-frame vl-masthead">
        <Link href="/" prefetch={false} className="vl-back">
          <Arrow /> Mohammed Bin Shamlan
        </Link>
        <p>Build notes · 2026</p>
      </header>

      <main id="experiment" className="vl-main" tabIndex={-1}>
        <header className="vl-frame vl-head">
          <h1 className="vl-title">
            <span>One brief.</span>
            <span>Two builds.</span>
          </h1>
          <div className="vl-lede">
            <p className="vl-intro">
              I built the same portfolio twice. A simple prompt produced the
              first draft. Structured prompts and browser reviews guided the
              second build.
            </p>
            <a href="#comparison" className="vl-cta">
              Compare the builds <Arrow />
            </a>
          </div>
        </header>

        <section
          className="vl-frame vl-stage"
          id="comparison"
          tabIndex={-1}
          aria-label="Compare the two builds"
        >
          {versions.map((version) => (
            <Showcase key={version.side} version={version} onOpen={open} />
          ))}
        </section>

        <Evolution />
      </main>

      <footer className="vl-frame vl-foot">
        <h2 id="vl-end-title" className="vl-end-title">
          See both versions
        </h2>
        <nav className="vl-end-links" aria-labelledby="vl-end-title">
          <Link href="/version-a" prefetch={false}>
            Open the first draft <Arrow />
          </Link>
          <Link href="/" prefetch={false}>
            Back to the portfolio <Arrow />
          </Link>
        </nav>
      </footer>

      {leaving ? (
        <div
          className={`vl-curtain vl-curtain-${leaving.side}`}
          style={leaving.style}
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={leaving.src} alt="" className="vl-curtain-img" />
        </div>
      ) : null}
    </>
  );
}
