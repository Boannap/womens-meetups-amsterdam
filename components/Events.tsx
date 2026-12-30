"use client";

import { useEffect, useState } from "react";
import { useSeats, isEventFull, urgency, capacity, takenTotal } from "@/lib/useSeats";
import type { Dict, Lang, MeetupEvent } from "@/lib/site";

/** "Tafels: Nederlands, Engels en gemengd": the languages this date has tables in (from events.json), own language first. */
function tableLangs(e: MeetupEvent, nl: boolean): string {
  const has = new Set<string>(e.tables.map((tb) => tb.lang));
  const order = (nl ? ["nl", "en", "mix"] : ["en", "nl", "mix"]).filter((l) => has.has(l));
  if (order.length < 2) return "";
  const name: Record<string, string> = nl ? { nl: "Nederlands", en: "Engels", mix: "gemengd" } : { nl: "Dutch", en: "English", mix: "mixed" };
  const list = order.map((l) => name[l]);
  return `${nl ? "Tafels" : "Tables"}: ${list.slice(0, -1).join(", ")} ${nl ? "en" : "and"} ${list[list.length - 1]}`;
}

/** linkTo: used by the embed on other sites. Then the button opens our site with that date picked (in the whole tab, not the iframe). */
export default function Events({ lang, t, events, linkTo }: { lang: Lang; t: Dict; events: MeetupEvent[]; linkTo?: (id: string) => string }) {
  const seats = useSeats();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const nl = lang === "nl";
  const daysLeft = (iso: string) => Math.max(0, Math.floor((new Date(iso).getTime() - (now ?? Date.now())) / 86400000));
  const countdown = (iso: string) => {
    if (now === null) return null;
    let s = Math.max(0, Math.floor((new Date(iso).getTime() - now) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return <span className="cd" aria-label={nl ? `Nog ${d} dagen` : `${d} days to go`}>⏳ <b>{d}</b>d <b>{pad(h)}</b>{nl ? "u" : "h"} <b>{pad(m)}</b>m <b>{pad(s)}</b>s</span>;
  };
  const locale = lang === "nl" ? "nl-NL" : "en-GB";
  const fmt = (d: string, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: "Europe/Amsterdam", ...o }).format(new Date(d));

  const list = events
    .filter((e) => new Date(e.end) > new Date());

  return (
    <>
      <div className="events">
        {list.length === 0 && <p className="empty">{t.ev_none}</p>}
        {list.map((e) => {
          const left = isEventFull(e, seats) ? 0 : Math.max(0, capacity(e, seats) - takenTotal(e, seats));
          return (
            <article className="ev" key={e.id}>
              <div className="ev-dcol">
                <div className="ev-date scallop">
                  <div className="d">{fmt(e.date, { day: "numeric" })}</div>
                  <div className="m">{fmt(e.date, { month: "short" })}</div>
                </div>
                {left > 0 && now !== null && <span className="ev-days">{nl ? `nog ${daysLeft(e.date)} dagen` : `${daysLeft(e.date)} days to go`}</span>}
              </div>
              <div>
                {e.badge && <span className="ev-badge">✨ {e.badge[lang]}</span>}
                <h3>{e.title[lang]}</h3>
                <div className="meta">
                  {e.window
                    ? <span>🕑 <time dateTime={e.date}>{fmt(e.date, { weekday: "long" })}</time>, {nl ? `start tussen ${e.window[0]} en ${e.window[1]} (je tijd hoor je 2 dagen van tevoren)` : `starting between ${e.window[0]} and ${e.window[1]} (your time follows 2 days before)`}</span>
                    : <span>🕑 <time dateTime={e.date}>{fmt(e.date, { weekday: "long" })} {fmt(e.date, { hour: "2-digit", minute: "2-digit" })}</time> - {fmt(e.end, { hour: "2-digit", minute: "2-digit" })}</span>}
                  <span>📍 {e.areas} · {t.ev_cafe}</span>
                  {tableLangs(e, nl) && <span className="ev-langs">💬 {tableLangs(e, nl)}</span>}
                </div>
              </div>
              <div className="ev-r">
                {left > 0 && countdown(e.date)}
                {left > 0 ? <span className="left">{urgency(e, seats, lang === "nl") || (lang === "nl" ? "Plekken beschikbaar" : "Seats available")}</span> : <span className="left soldout">{t.ev_soldout}</span>}
                <span className="price">{t.ev_price}</span>
                {e.waitlistClosed ? <span className="btn btn-wine" aria-disabled="true" style={{ opacity: 0.55, cursor: "default" }}>{lang === "nl" ? "Wachtlijst gesloten" : "Waitlist closed"}</span> : <a className="btn btn-wine" href={linkTo ? linkTo(e.id) : "#join"} target={linkTo ? "_top" : undefined} onClick={linkTo ? undefined : () => window.dispatchEvent(new CustomEvent("wma:pick-event", { detail: e.id }))}>{left > 0 ? (e.urgency ? (lang === "nl" ? "Pak een van de laatste plekken" : "Grab one of the last seats") : t.ev_reserve) : t.ev_full}</a>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
