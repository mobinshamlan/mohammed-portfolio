import { Alexandria, Readex_Pro } from "next/font/google";
import "./frame.css";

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

export default function GthrzLayout({ children }: LayoutProps<"/projects/gthrz">) {
  return <div className={`vb ${display.variable} ${text.variable}`}>{children}</div>;
}
