import { Alexandria, Readex_Pro, Vazirmatn } from "next/font/google";
import "./styles/base.css";
import "./styles/home.css";
import "./styles/case.css";
import "./styles/demos.css";
import "./styles/opening.css";
import "./styles/work.css";
import "./styles/story.css";
import "./styles/toolkit.css";
import "./styles/certs.css";
import "./styles/scenes-naqah.css";
import "./styles/scenes-tammeni.css";
import "./styles/scenes-seet.css";
import "./styles/scenes-kashta.css";
import "./styles/scenes-amanah.css";
import "./styles/scenes-gthrz.css";
import "./styles/scenes-nasser.css";
import "./styles/proof-naqah.css";
import "./styles/proof-tammeni.css";
import "./styles/proof-seet.css";
import "./styles/proof-kashta.css";
import "./styles/proof-amanah.css";
import "./styles/proof-gthrz.css";
import "./styles/proof-nasser.css";

// The portfolio: one display face and one text face, both Arabic and Latin.
const display = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["700", "800"],
  variable: "--font-vb-display",
  display: "swap",
});

const text = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["400"],
  variable: "--font-vb-text",
  display: "swap",
});

// Nasser's chapter is set in his own site's face, light and thin. Loaded only when the chapter needs it.
const nasser = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400"],
  variable: "--font-ns",
  display: "swap",
  preload: false,
});

export default function PortfolioLayout({ children }: LayoutProps<"/">) {
  return <div className={`vb ${display.variable} ${text.variable} ${nasser.variable}`}>{children}</div>;
}
