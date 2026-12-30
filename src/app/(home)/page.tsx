import type { Metadata } from "next";
import { Bar } from "@/components/home/bar";
import { Certificates } from "@/components/home/certificates";
import { Door } from "@/components/home/door";
import { Ending } from "@/components/home/ending";
import { Music } from "@/components/home/music";
import { Opening } from "@/components/home/opening";
import { Projects } from "@/components/home/projects";
import { Skills } from "@/components/home/skills";

export const metadata: Metadata = {
  title: { absolute: "Mohammed Bin Shamlan — Software engineer building AI products" },
  description:
    "Software engineer in Riyadh building AI products: voice agents, Arabic apps and LLM tools. Open to work.",
};

export default function HomePage() {
  return (
    <>
      <a href="#work" className="ms-skip">
        Skip to the projects
      </a>
      <Opening />
      <main>
        <Bar />
        <Projects />
        <Skills />
        <Door />
        <Certificates />
        <Music />
        <Ending />
      </main>
    </>
  );
}
