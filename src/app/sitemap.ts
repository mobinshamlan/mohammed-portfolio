import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Only the pages of the portfolio itself. The build notes, the first draft and
// the old /version-b links still open, but search engines leave them out.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "projects/gthrz/"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
