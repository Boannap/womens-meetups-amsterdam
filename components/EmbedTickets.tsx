"use client";

import { useEffect, useRef } from "react";
import EVENTS_RAW from "@/lib/events.json";
import { useSeats, isEventFull } from "@/lib/useSeats";
import type { Lang } from "@/lib/site";

type Ev = { id: string; date: string; end: string; tables: unknown[]; urgency?: Record<Lang, string>; waitlistClosed?: boolean; soldOut?: boolean };

/**
 * Small ticket widget for other websites (cafés, partners): the next dates with a direct "grab your seat" link,
 * in our own look. Opens the booking form on our site with that date picked, tagged with ?utm_source=embed&utm_campaign=<src>.
 * Tells the page around it how tall it is, so the iframe never gets a scrollbar. No cookies.
 */
export default function EmbedTickets({ lang, src }: { lang: Lang; src: string }) {
  const nl = lang === "nl";
  const seats = useSeats();
  const box = useRef<HTMLDivElement>(null);
  const events = (EVENTS_RAW as Ev[]).filter((e) => new Date(e.end) > new Date() && !e.soldOut && !e.waitlistClosed).slice(0, 3);
  const base = nl ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
  const link = (id?: string) => `${base}/?utm_source=embed&utm_campaign=${encodeURIComponent(src)}${id ? `&date=${id}` : ""}#join`;
  const day = (d: string) => new Intl.DateTimeFormat(nl ? "nl-NL" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Amsterdam" }).format(new Date(d));
  const time = (d: string) => new Intl.DateTimeFormat("nl-NL", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(new Date(d));

  useEffect(() => {
    const send = () => { try { parent.postMessage({ wmaEmbed: true, height: Math.ceil(box.current?.getBoundingClientRect().height ?? 0) + 4 }, "*"); } catch {} };
    send();
    const ro = new ResizeObserver(send); if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="emb" ref={box}>
      <div className="emb-top">
        <p className="emb-kick">{nl ? "Zes meiden. Eén tafel." : "Six women. One table."}</p>
        <h2 className="emb-h">{nl ? "Schuif aan bij de volgende tafel ☕" : "Join the next table ☕"}</h2>
        <p className="emb-sub">{nl ? "Koffiemeetups in Amsterdam, gematcht op persoonlijkheid. Eerste koffie van ons." : "Coffee meetups in Amsterdam, matched by personality. First coffee's on us."}</p>
      </div>
      <ul className="emb-list">
        {events.length === 0 && <li className="emb-row"><span>{nl ? "Nieuwe data volgen snel." : "New dates coming soon."}</span></li>}
        {events.map((e) => {
          const full = isEventFull(e as never, seats);
          const lvl = seats.level?.[e.id] ?? 0;
          const tag = full ? (nl ? "Vol, wachtlijst" : "Full, waitlist") : lvl >= 2 || e.urgency ? (e.urgency?.[lang] ?? (nl ? "Laatste plekken" : "Last seats")) : lvl >= 1 ? (nl ? "Loopt hard" : "Filling up") : "";
          return (
            <li className="emb-row" key={e.id}>
              <div className="emb-when">
                <b>{day(e.date)}</b>
                <span>{time(e.date)} – {time(e.end)} · €12,50</span>
                {tag && <em className={full ? "full" : ""}>{tag}</em>}
              </div>
              <a className="emb-btn" href={link(e.id)} target="_top" rel="noopener">{full ? (nl ? "Op de wachtlijst" : "Join the waitlist") : nl ? "Pak je plek →" : "Grab your seat →"}</a>
            </li>
          );
        })}
      </ul>
      <a className="emb-logo" href={link()} target="_top" rel="noopener" aria-label="Women's Meetups in Amsterdam">
        <span className="g">women&apos;s meetups</span> <span className="c">in Amsterdam</span>
      </a>
    </div>
  );
}
