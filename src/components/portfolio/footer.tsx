import Link from "next/link";
import { contact } from "@/lib/contact";

/** The ground under the last dune: the name, how the site was made, and the two profiles. */
export function Footer() {
  return (
    <footer className="vb-footer">
      <p className="vb-footer-sign">&copy; {new Date().getFullYear()} Mohammed Bin&nbsp;Shamlan</p>
      <ul className="vb-footer-links">
        <li>
          <Link href="/experiment" prefetch={false}>
            How this site was built
          </Link>
        </li>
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
    </footer>
  );
}
