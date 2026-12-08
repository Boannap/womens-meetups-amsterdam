"use client";

import { useEffect, useState } from "react";
import { useSeats, isEventFull, urgency, capacity, takenTotal } from "@/lib/useSeats";
import type { Dict, Lang, MeetupEvent } from "@/lib/site";

export default function Events({ lang, t, events }: { lang: Lang; t: Dict; events: MeetupEvent[] }) {
  const seats = useSeats();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(id); }, []);
  const nl = lang === "nl";
  const daysLeft = (iso: string) => Math.max(0, Math.floor((new Date(iso).getTime() - (now ?? Date.now())) / 86400000));
  const countdown = (iso: string) => {
    if (now === null) return null;
    const d = Math.max(0, Math.ceil((new Date(iso).getTime() - now) / 86400000));
    return <span className="cd">{nl ? (d === 1 ? "nog 1 dag ☕" : `nog ${d} dagen ☕`) : (d === 1 ? "1 day to go ☕" : `${d} days to go ☕`)}</span>;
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
                <h3>{e.title[lang]}</h3>
                <div className="meta">
                  <span>🕑 <time dateTime={e.date}>{fmt(e.date, { weekday: "long" })} {fmt(e.date, { hour: "2-digit", minute: "2-digit" })}</time> - {fmt(e.end, { hour: "2-digit", minute: "2-digit" })}</span>
                  <span>📍 {e.areas} · {t.ev_cafe}</span>
                </div>
              </div>
              <div className="ev-r">
                {left > 0 && countdown(e.date)}
                {left > 0 ? <span className="left">{urgency(e, seats, lang === "nl") || (lang === "nl" ? "Plekken beschikbaar" : "Seats available")}</span> : <span className="left soldout">{t.ev_soldout}</span>}
                <span className="price">{t.ev_price}</span>
                {e.waitlistClosed ? <span className="btn btn-wine" aria-disabled="true" style={{ opacity: 0.55, cursor: "default" }}>{lang === "nl" ? "Wachtlijst gesloten" : "Waitlist closed"}</span> : <a className="btn btn-wine" href="#join" onClick={() => window.dispatchEvent(new CustomEvent("wma:pick-event", { detail: e.id }))}>{left > 0 ? (e.urgency ? (lang === "nl" ? "Pak een van de laatste plekken" : "Grab one of the last seats") : t.ev_reserve) : t.ev_full}</a>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
