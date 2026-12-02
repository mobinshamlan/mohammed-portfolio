import Image from "next/image";
import { contact } from "@/lib/contact";
import { graduation } from "@/lib/portrait";
import { publicUrl } from "@/lib/site";
import { JumpLink } from "./jump-link";

/** The graduation portrait lifted off its studio backdrop, sized for the opening. */
const cutout = {
  src: publicUrl("/images/graduation/hero-cutout.webp"),
  width: 620,
  height: 1130,
} as const;

export function Hero() {
  return (
    <section id="home" className="vb-open" aria-labelledby="hero-title">
      <h1 id="hero-title" className="vb-open-name" data-rise="1">
        <span>Mohammed</span> <span>Bin&nbsp;Shamlan</span>
      </h1>

      <p className="vb-open-role" data-rise="2">
        Software engineer building AI products
        <span className="vb-open-statuses">
          <span className="vb-open-status">{contact.status}</span>
          <span className="vb-open-status" data-tone="now">{contact.now}</span>
        </span>
      </p>

      <div className="vb-open-actions" data-rise="3">
        <JumpLink to="work" className="vb-btn vb-open-go">
          See my work
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true" focusable="false">
            <path d="M10 4v12m-5-5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </JumpLink>
      </div>

      <figure className="vb-open-figure" data-rise="2">
        <span className="vb-open-light" aria-hidden="true" />
        <Image
          src={cutout.src}
          alt={graduation.alt}
          width={cutout.width}
          height={cutout.height}
          sizes="(max-width: 899px) 40vw, 21rem"
          preload
          className="vb-open-img"
        />
        {/* The ribbon trails off the diploma, out past the sleeve and down to the dune. */}
        <svg
          className="vb-open-thread"
          viewBox="0 0 170 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M 102 39.5 C 96 45 86 47.5 73 49 C 50 52 38 66 42 80 C 45 90 48 96 48 104" />
        </svg>
      </figure>
    </section>
  );
}
