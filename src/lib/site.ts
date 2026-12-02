/** GitHub Pages project site lives under this path. Also written into public/app/offline.html. */
export const BASE_PATH = "/mohammed-portfolio";

/** Public address of the site, for link previews and the sitemap. */
export const SITE_URL = `https://mobinshamlan.github.io${BASE_PATH}/`;

/**
 * Prefix a public-folder or downloaded file URL, including next/image src
 * (unoptimized images do not receive basePath). Do not use it on next/link
 * hrefs, which already do.
 */
export function publicUrl(path: string) {
  if (!path || /^https?:\/\//.test(path) || path.startsWith("mailto:")) {
    return path;
  }

  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }

  return `${BASE_PATH}${normalized}`;
}

/** Strip a trailing slash so route checks still work with trailingSlash: true. */
export function appPath(pathname: string) {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "") || "/";
}
