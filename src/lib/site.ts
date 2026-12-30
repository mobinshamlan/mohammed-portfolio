/** Public address of the site, for link previews and the sitemap. */
export const SITE_URL = "https://mobinshamlan.vercel.app/";

/** The address of a file in public/. Links to other sites and emails stay as they are. */
export function publicUrl(path: string) {
  if (!path || path.startsWith("/") || /^(https?:\/\/|mailto:)/.test(path)) {
    return path;
  }

  return `/${path}`;
}

/** Strip a trailing slash so route checks still work with trailingSlash: true. */
export function appPath(pathname: string) {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "") || "/";
}
