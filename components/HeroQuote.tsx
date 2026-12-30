"use client";

import { useEffect, useState } from "react";
import { loadQuotes, type PublicQuote } from "@/lib/quotes";

/** Short real review in the hero (Dutch page): the first one or two sentences of an approved Dutch review, links to all reviews. */
const DUTCH = /\b(de|het|een|echt|leuk|gezellig|meiden|elkaar|waren|was)\b/i;
function short(q: string) {
  const parts = q.match(/[^.!?]+[.!?]+/g) ?? [q];
  let out = "";
  for (const p of parts) { if ((out + p).trim().length > 120 && out) break; out += p; }
  return out.trim();
}
export default function HeroQuote() {
  const [q, setQ] = useState<PublicQuote | null>(null);
  useEffect(() => { loadQuotes().then((d) => setQ(d.find((x) => DUTCH.test(x.quote)) ?? null)); }, []);
  if (!q) return null;
  return (
    <a href="#reviews" className="hero-quote" data-track="hero_quote">
      {q.photo ? <img src={q.photo} alt="" width={36} height={36} loading="lazy" /> : null}
      <span><span className="hq-stars" aria-label={q.rating ? `${q.rating}/5` : undefined}>{q.rating ? "♥".repeat(q.rating) : ""}</span> &ldquo;{short(q.quote)}&rdquo; <b>{q.first_name}</b></span>
    </a>
  );
}
