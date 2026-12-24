"use client";

import { useAb } from "./Ab";

/** Main button. Its text can be A/B tested by the Conversie-agent (slot "hero_cta"); results show in the dashboard. */
export default function HeroCta({ a, lang }: { a: string; b?: string; lang: "nl" | "en" }) {
  const { txt, v } = useAb("hero_cta", lang, a);
  return <a href="#join" className="btn btn-wine" data-track={`hero_cta_${v ?? "A"}`}>{txt}</a>;
}
