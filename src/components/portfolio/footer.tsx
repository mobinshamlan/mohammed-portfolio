import Link from "next/link";

/** The ground under the last dune: the name and how the site was made. */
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
      </ul>
    </footer>
  );
}
