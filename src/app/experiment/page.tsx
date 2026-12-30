import type { Metadata } from "next";
import { Oswald, Plus_Jakarta_Sans } from "next/font/google";
import { Landing } from "@/components/landing/landing";
import "./landing.css";

const display = Oswald({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-vl-display",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-vl-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "How this site was built",
  robots: { index: false },
  description:
    "One brief, two builds. Compare the first portfolio draft with the current site, shaped through structured prompts, a design direction and browser reviews.",
};

export default function ExperimentPage() {
  return (
    <div className={`vl ${display.variable} ${sans.variable}`}>
      <Landing />
    </div>
  );
}
