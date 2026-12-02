import type { Metadata } from "next";
import { Footer } from "@/components/portfolio/footer";
import { GthrzBuilt } from "@/components/portfolio/gthrz-page/built";
import { GthrzEnding } from "@/components/portfolio/gthrz-page/ending";
import { GthrzHero } from "@/components/portfolio/gthrz-page/hero";
import { GthrzHow } from "@/components/portfolio/gthrz-page/how";
import { GthrzPlanner } from "@/components/portfolio/gthrz-page/planner";
import { GthrzTry } from "@/components/portfolio/gthrz-page/try";
import { Nav } from "@/components/portfolio/nav";
import { MotionRoot } from "@/components/portfolio/reveal";
import { projectById } from "@/lib/projects";
import "./gthrz.css";
import "./planner.css";

const project = projectById.gthrz;

export const metadata: Metadata = {
  title: "Gthrz",
  description:
    "Gthrz, a React Native app for hosting gatherings: guests ask to join, the host approves, and the address appears only for approved guests at the time the host picks. Try the host's side on sample data.",
};

export default function GthrzPage() {
  return (
    <>
      <a href="#case" className="vb-skip">
        Skip to content
      </a>
      <MotionRoot />
      <Nav tone="dark" field={project.field} fieldInk={project.fieldInk} />
      <main id="case" className="gzp" tabIndex={-1}>
        <GthrzHero />
        <GthrzHow />
        <GthrzTry />
        <GthrzPlanner />
        <GthrzBuilt />
        <GthrzEnding />
      </main>
      <Footer />
    </>
  );
}
