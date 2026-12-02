"use client";

import { useEffect } from "react";
import { BASE_PATH } from "@/lib/site";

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
      .register(`${BASE_PATH}/sw.js`, { scope: `${BASE_PATH}/` })
      .catch(() => {
        // The site works the same without it; nothing to tell the visitor.
      });
  }, []);

  return null;
}
