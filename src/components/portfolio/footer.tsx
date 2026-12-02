import Link from "next/link";
import { contact } from "@/lib/contact";

export function Footer() {
  return (
    <footer className="vb-footer">
      <div className="vb-footer-top">
        <div className="vb-footer-sign">
          <p className="vb-footer-name">Mohammed Bin&nbsp;Shamlan</p>
          <p className="vb-footer-place">Software engineer building AI products, based in Riyadh</p>
        </div>
        <nav className="vb-footer-nav" aria-label="Site details">
          <ul>
            <li>
              <Link href="/experiment" prefetch={false}>
                How this site was built
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* The red thread ties off here. */}
      <div className="vb-footer-knot" aria-hidden="true" />

      <div className="vb-footer-end">
        <p>&copy; {new Date().getFullYear()} Mohammed Bin Shamlan</p>
        <ul className="vb-footer-out">
          <li>
            <a href={contact.github.href} target="_blank" rel="noreferrer">
              GitHub<span className="vb-sr"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={contact.linkedin.href} target="_blank" rel="noreferrer">
              LinkedIn<span className="vb-sr"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
