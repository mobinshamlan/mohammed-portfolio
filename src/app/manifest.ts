import type { MetadataRoute } from "next";
import { publicUrl } from "@/lib/site";

export const dynamic = "force-static";

// Lets phones add the portfolio to the home screen and open it full screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: publicUrl("/"),
    name: "Mohammed Bin Shamlan — Portfolio",
    short_name: "Mohammed",
    description:
      "Software engineer in Riyadh building AI products: projects, skills, certificates and CV.",
    start_url: publicUrl("/"),
    scope: publicUrl("/"),
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "en",
    dir: "ltr",
    categories: ["portfolio", "productivity"],
    icons: [
      { src: publicUrl("/app/cowhide-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: publicUrl("/app/cowhide-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: publicUrl("/app/cowhide-maskable-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
