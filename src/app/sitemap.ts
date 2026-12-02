import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Old /version-b links only forward, so they are left out.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "projects/gthrz/", "experiment/", "version-a/"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
