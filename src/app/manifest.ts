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
      "Six products by Mohammed Bin Shamlan, each with a try-it that runs in the browser.",
    start_url: publicUrl("/"),
    scope: publicUrl("/"),
    display: "standalone",
    background_color: "#0a0f1d",
    theme_color: "#0a0f1d",
    lang: "en",
    dir: "ltr",
    categories: ["portfolio", "productivity"],
    icons: [
      { src: publicUrl("/app/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: publicUrl("/app/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: publicUrl("/app/icon-maskable-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
