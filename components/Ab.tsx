"use client";

import { useEffect, useState } from "react";
import { track } from "./Tracker";

/**
 * Text slots the Conversie-agent can A/B (or A/B/C) test without a deploy (table public.experiments).
 * Running test: each browser tab gets A or B (or A, B or C when the slot has a C, 1/3 each), kept for the tab only
 * like the tracker id, and logs an "exp" event. A slot with lang ("nl" or "en") only tests that language:
 * the other language sees the normal text and logs nothing.
 * Finished test: everyone (of that language) sees the winner. No test: the normal site text.
 */
type Txt = { nl?: string | null; en?: string | null };
type V = "A" | "B" | "C";
type Slot = { run: boolean; lang?: "nl" | "en"; a?: Txt; b?: Txt; c?: Txt; w?: Txt };
let cache: Promise<Record<string, Slot>> | null = null;
const load = (): Promise<Record<string, Slot>> => (cache ??= fetch("/api/ab").then((r) => (r.ok ? r.json() : {})).catch(() => ({})) as Promise<Record<string, Slot>>);

export function useAb(slot: string, lang: "nl" | "en", def: string) {
  const [txt, setTxt] = useState(def);
  const [v, setV] = useState<V | null>(null);
  useEffect(() => {
    let alive = true;
    load().then((all) => {
      const s = all[slot];
      if (!alive || !s) return;
      if (s.lang && s.lang !== lang) return; // test for the other language only
      if (!s.run) { if (s.w?.[lang]) setTxt(s.w[lang] as string); return; }
      const opts: V[] = s.c ? ["A", "B", "C"] : ["A", "B"];
      const pick = () => opts[Math.floor(Math.random() * opts.length)];
      let x: V;
      try {
        const kept = sessionStorage.getItem(`wma-ab-${slot}`) as V | null;
        x = kept && opts.includes(kept) ? kept : pick();
        sessionStorage.setItem(`wma-ab-${slot}`, x);
      } catch { x = pick(); }
      const t = (x === "C" ? s.c : x === "B" ? s.b : s.a)?.[lang];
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
