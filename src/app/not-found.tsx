import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import Link from "next/link";

/** Shared with the offline page. Written into this page, so no other page fetches it. */
const styles = readFileSync(join(process.cwd(), "public/app/missing.css"), "utf8");

// Not preloaded: this page is part of every other one, and they should not fetch it early.
const words = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-words",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Page not found",
};

/**
 * The words are drawn as outlines, cut wide for computers and narrow for
 * phones, so only the small words need a font. Inside the installed app there is no
 * browser back button, so it always offers a way home.
 */
export default function NotFound() {
  return (
    <main className={`nf ${words.variable}`}>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <h1>
        <span>This page is not here</span>
        <svg className="nf-wide" viewBox="0 0 7864 690" aria-hidden="true"><path d="M0 682H283V201H285L645 682H1090V7H807V469H806L457 7H0ZM1751 690Q1983 690 2129 602Q2275 514 2275 345Q2275 175 2129 88Q1983 0 1751 0Q1519 0 1374 87Q1228 174 1228 345Q1228 514 1374 602Q1520 690 1751 690ZM1751 509Q1644 509 1578 468Q1511 426 1511 345Q1511 263 1578 222Q1644 181 1751 181Q1859 181 1926 222Q1992 263 1992 345Q1992 426 1926 468Q1859 509 1751 509ZM2711 682H2994V188H3323V7H2381V188H2711ZM3882 682H4165V448H4559V682H4842V7H4559V266H4165V7H3882ZM5000 682H5829V501H5283V428H5778V260H5283V188H5829V7H5000ZM5972 682H6255V469H6579Q6725 469 6812 414Q6899 359 6899 238Q6899 116 6817 62Q6735 7 6599 7H5972ZM6606 682H6926L6608 366H6320ZM6255 299V188H6518Q6569 188 6592 201Q6616 214 6616 244Q6616 273 6593 286Q6570 299 6518 299ZM7036 682H7864V501H7318V428H7814V260H7318V188H7864V7H7036Z" /></svg>
        <svg className="nf-narrow" viewBox="0 0 3141 686" aria-hidden="true"><path d="M0 682H184V142H188L250 682H543V7H357L354 540H352L290 7H0ZM789 686Q974 686 992 593Q1010 500 1010 344Q1010 187 992 94Q974 0 789 0Q605 0 587 93Q570 186 570 344Q570 500 588 593Q606 686 789 686ZM789 553Q772 553 764 537Q755 522 755 344Q755 161 764 147Q772 133 789 133Q808 133 816 147Q824 161 824 344Q824 522 816 537Q808 553 789 553ZM1127 682H1314V140H1408V7H1033V140H1127ZM1574 682H1761V414H1818V682H2005V7H1818V281H1761V7H1574ZM2035 682H2345V548H2222V407H2338V277H2222V140H2345V7H2035ZM2372 682H2560V400H2666Q2782 400 2792 338Q2802 275 2802 213Q2802 149 2793 78Q2783 7 2668 7H2372ZM2620 682H2812L2751 361L2572 374ZM2560 286V140H2595Q2609 140 2612 158Q2614 176 2614 214Q2614 250 2612 268Q2610 286 2595 286ZM2831 682H3141V548H3018V407H3134V277H3018V140H3141V7H2831Z" /></svg>
      </h1>
      <p>The link may be old or mistyped. The projects, the CV and how to reach me are all on the home page.</p>
      <Link href="/">Back to the portfolio</Link>
    </main>
  );
}
