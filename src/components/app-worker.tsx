"use client";

import { useEffect } from "react";

/**
 * Registers the service worker in public/sw.js so the installed app opens
 * fast and still shows pages already visited when the phone is offline.
 * Skipped in development, where cached files would hide edits.
 */
export function AppWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js")
      .catch(() => {
        // The site works the same without it; nothing to tell the visitor.
      });
  }, []);

  return null;
}
