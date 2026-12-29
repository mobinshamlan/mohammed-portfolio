import { useCallback, useSyncExternalStore } from "react";

/** Whether a media query matches. False during server rendering and hydration. */
export function useMedia(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The one width where the page changes layout. Matches the CSS. */
export const PHONE = "(max-width: 760px)";

export const usePhone = () => useMedia(PHONE);

/** The visitor asked their device for less motion. */
export const useStill = () => useMedia("(prefers-reduced-motion: reduce)");
