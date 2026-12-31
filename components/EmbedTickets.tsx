"use client";

import { useEffect, useRef } from "react";
import Events from "./Events";
import { dict, EVENTS, type Lang } from "@/lib/site";

/**
 * Ticket widget for other websites (cafés, partners): exactly our own event cards from the home page.
 * The buttons open our site with that date picked, tagged ?utm_source=embed&utm_campaign=<src>.
 * Tells the page around it how tall it is, so the iframe never gets a scrollbar. No cookies.
 */
export default function EmbedTickets({ lang, src }: { lang: Lang; src: string }) {
  const box = useRef<HTMLDivElement>(null);
  const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
  const link = (id?: string) => `${base}/?utm_source=embed&utm_campaign=${encodeURIComponent(src)}${id ? `&date=${id}` : ""}#join`;

  useEffect(() => {
    const send = () => { try { parent.postMessage({ wmaEmbed: true, height: Math.ceil(box.current?.getBoundingClientRect().height ?? 0) + 8 }, "*"); } catch {} };
    send();
    const ro = new ResizeObserver(send); if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="emb2" ref={box}>
      <a className="emb-hero" href={link()} target="_top" rel="noopener">
        <span className="emb-slides" aria-label={lang === "nl" ? "Foto's van onze eerste tafel" : "Photos from our first table"}>
          {["links-hero", "sfeer-1", "sfeer-2", "sfeer-4", "sfeer-5"].map((f, i) => (
            <img key={f} src={`/meetups/${f}.jpg`} alt="" width={360} height={240} loading={i ? "lazy" : "eager"} style={{ animationDelay: `${i * 4}s` }} />
          ))}
        </span>
        <span className="emb-hero-txt">
          <span className="emb-kick">women&apos;s meetups <i>in Amsterdam</i></span>
          <strong>{lang === "nl" ? "Zes meiden. Eén tafel." : "Six girls. One table."}</strong>
          <span className="emb-lead">{lang === "nl" ? "We matchen je via een korte quiz met vijf andere vrouwen, samen aan één tafel in een knus café. Met host en vragenkaartjes." : "A short quiz matches you with five other women, together at one table in a cosy café. With a host and conversation cards."}</span>
          <span className="emb-chips"><span>☕ {lang === "nl" ? "eerste koffie van ons" : "first coffee on us"}</span><span>{lang === "nl" ? "NL & EN tafels" : "Dutch & English tables"}</span></span>
        </span>
      </a>
      <Events lang={lang} t={dict(lang)} events={EVENTS} linkTo={link} />
      <a className="emb-logo" href={link()} target="_top" rel="noopener" aria-label="Women's Meetups in Amsterdam">
        <span className="g">women&apos;s meetups</span> <span className="c">in Amsterdam</span>
      </a>
    </div>
  );
}
