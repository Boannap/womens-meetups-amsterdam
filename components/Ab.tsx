"use client";

import { useEffect, useState } from "react";
import { track } from "./Tracker";

/**
 * Text slots the Conversie-agent can A/B test without a deploy (table public.experiments).
 * Running test: each browser tab gets A or B (kept for the tab only, like the tracker id) and logs an "exp" event.
 * Finished test: everyone sees the winner. No test: the normal site text.
 */
type Txt = { nl: string; en: string };
type Slot = { run: boolean; a?: Txt; b?: Txt; w?: Txt };
let cache: Promise<Record<string, Slot>> | null = null;
const load = (): Promise<Record<string, Slot>> => (cache ??= fetch("/api/ab").then((r) => (r.ok ? r.json() : {})).catch(() => ({})) as Promise<Record<string, Slot>>);

export function useAb(slot: string, lang: "nl" | "en", def: string) {
  const [txt, setTxt] = useState(def);
  const [v, setV] = useState<"A" | "B" | null>(null);
  useEffect(() => {
    let alive = true;
    load().then((all) => {
      const s = all[slot];
      if (!alive || !s) return;
      if (!s.run) { if (s.w?.[lang]) setTxt(s.w[lang]); return; }
      let x: "A" | "B";
      try { x = (sessionStorage.getItem(`wma-ab-${slot}`) as "A" | "B") || (Math.random() < 0.5 ? "A" : "B"); sessionStorage.setItem(`wma-ab-${slot}`, x); }
      catch { x = Math.random() < 0.5 ? "A" : "B"; }
      const t = (x === "B" ? s.b : s.a)?.[lang];
      if (t) setTxt(t);
      setV(x); track("exp", slot, undefined, x);
    });
    return () => { alive = false; };
  }, [slot, lang]);
  return { txt, v };
}

export default function Ab({ slot, lang, def }: { slot: string; lang: "nl" | "en"; def: string }) {
  return <>{useAb(slot, lang, def).txt}</>;
}
