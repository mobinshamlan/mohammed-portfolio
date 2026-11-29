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
  kicker: string;
  title: string;
  blurb: string;
  cta: string;
  alt: string;
  desktop: Shot;
  mobile: Shot;
};

const versions: Version[] = [
  {
    side: "a",
    href: "/version-a",
    kicker: "Version A",
    title: "First draft",
    blurb: "Built from a single, simple prompt, and kept exactly as it came out.",
    cta: "Open Version A",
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
    kicker: "Version B",
    title: "Current portfolio",
    blurb:
      "Built through structured prompts, a clear design direction and browser reviews. This is the current site.",
    cta: "Open Version B",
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
            <span className="vl-win-version">{version.kicker}</span>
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
    title: "A design brief",
    text: "Palette, type and an editorial direction, set before anything was built.",
  },
  {
    title: "Selected work",
    text: "Projects as an index and a stage, not a list.",
  },
  {
    title: "Case studies",
    text: "Each product told with its own screens, the decision that shaped it, and working links.",
  },
  {
    title: "A visual direction",
    text: "A desert-night palette, Arabic names written right to left, and six projects shaped into stories.",
  },
  {
    title: "The route",
    text: "Education as a journey from Saudi Arabia to Brighton, London and back home.",
  },
  {
    title: "The details",
    text: "Skills with evidence, certificates as documents, a contact form with real states.",
  },
];

function Evolution() {
  const root = useRef<HTMLElement>(null);
  // null until hydration: the milestones show by default and animate only once JS can reveal them.
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    if (node.getBoundingClientRect().top < window.innerHeight) {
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
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={root}
      className="vl-ev"
      data-seen={seen === null ? undefined : seen}
      aria-labelledby="ev-title"
    >
      <div className="vl-ev-head">
        <p className="vl-kicker">How they evolved</p>
        <h2 id="ev-title" className="vl-ev-title">
          One prompt. Then a process.
        </h2>
      </div>

      <div className="vl-lane vl-lane-a">
        <p className="vl-lane-name">Version A</p>
        <div className="vl-track">
          <span className="vl-line vl-line-a" aria-hidden="true" />
          <div className="vl-step" style={{ "--i": 0 } as Vars}>
            <span className="vl-dot" aria-hidden="true" />
            <h3>One prompt, one pass</h3>
            <p>
              A complete portfolio in a single go: About, Education, Skills,
              Projects, Interests and Contact.
            </p>
          </div>
        </div>
      </div>

      <div className="vl-lane vl-lane-b">
        <p className="vl-lane-name">Version B</p>
        <ol className="vl-track vl-track-b">
          <li className="vl-line vl-line-b" aria-hidden="true" />
          {milestones.map((item, index) => (
            <li
              key={item.title}
              className="vl-step"
              style={{ "--i": index + 1 } as Vars}
            >
              <span className="vl-dot" aria-hidden="true" />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
        <p className="vl-method">
          Each step followed the same loop: propose a direction, approve it,
          build it, then check it in the browser.
        </p>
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
      <main id="experiment" className="vl-main" tabIndex={-1}>
        <header className="vl-head">
          <p className="vl-eyebrow">
            <Link href="/" prefetch={false}>
              Mohammed Bin Shamlan
            </Link>
            <span>Prompt experiment / 2026</span>
          </p>
          <h1 className="vl-title">
            <span>One brief.</span>
            <span>Two prompts.</span>
          </h1>
          <div className="vl-lede">
            <p className="vl-intro">
              The same portfolio, built twice. Version A came from one simple
              prompt and is kept as it was. Version B is the current portfolio,
              shaped through structured prompts, a clear design direction and
              browser reviews. Open either, or compare both.
            </p>
            <p className="vl-open">
              {versions.map((version) => (
                <Link
                  key={version.side}
                  href={version.href}
                  prefetch={false}
                  className={`vl-cta vl-open-${version.side}`}
                >
                  {version.cta}
                </Link>
              ))}
            </p>
          </div>
        </header>

        <div className="vl-stage">
          {versions.map((version) => (
            <Showcase key={version.side} version={version} onOpen={open} />
          ))}
        </div>

        <Evolution />

        <nav className="vl-end" aria-label="Choose a version">
          <p className="vl-kicker">Where to start</p>
          <ul>
            {versions.map((version) => (
              <li key={version.side}>
                <Link
                  href={version.href}
                  prefetch={false}
                  className="vl-end-row"
                >
                  <span className="vl-end-name">{version.kicker}</span>
                  <span className="vl-end-title">{version.title}</span>
                  <span className="vl-end-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <footer className="vl-foot">
          <p>
            <Link href="/" prefetch={false}>
              Mohammed Bin Shamlan
            </Link>
          </p>
          <p>Prompt experiment / 2026</p>
        </footer>
      </main>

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
