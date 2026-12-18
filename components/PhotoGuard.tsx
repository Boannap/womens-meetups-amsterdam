"use client";

import { useEffect } from "react";

/**
 * Makes copying photos a little harder: no right-click "save image", no dragging images to the desktop,
 * no long-press "save" on phones. (Screenshots can never be stopped; this only removes the easy ways.)
 * Not on the dashboard, where Boanna needs to save her own photos.
 */
export default function PhotoGuard() {
  useEffect(() => {
    if (location.pathname.startsWith("/dashboard")) return;
    const block = (e: Event) => { if ((e.target as HTMLElement | null)?.closest?.("img, picture, video, [data-photo]")) e.preventDefault(); };
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    return () => { document.removeEventListener("contextmenu", block); document.removeEventListener("dragstart", block); };
  }, []);
  return null;
}
