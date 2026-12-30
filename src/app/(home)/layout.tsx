import type { Viewport } from "next";
import { Anybody, Instrument_Sans } from "next/font/google";
import "./styles/base.css";
import "./styles/opening.css";
import "./styles/projects.css";
import "./styles/skills.css";
import "./styles/door.css";
import "./styles/certificates.css";
import "./styles/ending.css";

// Giant words: every letter can be cut from half to one and a half times its width.
const spine = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-spine",
  display: "swap",
});

const words = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-words",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function HomeLayout({ children }: LayoutProps<"/">) {
  return <div className={`ms ${spine.variable} ${words.variable}`}>{children}</div>;
}
