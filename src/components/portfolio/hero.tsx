import { contact } from "@/lib/contact";
import { JumpLink } from "./jump-link";
import { Pass } from "./pass";

export function Hero() {
  return (
    <section id="home" className="vb-open" aria-labelledby="hero-title">
      <div className="vb-open-copy">
        <h1 id="hero-title" className="vb-open-name" data-rise="1">
          Mohammed Bin&nbsp;Shamlan. <span className="vb-open-role">Software engineer building AI&nbsp;products.</span>
        </h1>
        <div className="vb-open-actions" data-rise="3">
          <JumpLink to="work" className="vb-btn vb-open-go">
            See my work
          </JumpLink>
          <a href={`mailto:${contact.email}`} className="vb-open-mail">
            Email me
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true" focusable="false">
              <path d="m8 5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
      <Pass />
    </section>
  );
}
