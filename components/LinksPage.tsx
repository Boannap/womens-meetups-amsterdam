import type { ReactNode } from "react";
import { EVENTS, INSTAGRAM, COMMUNITY, WHATSAPP, BOANNA_SOCIALS, homePath, partnerPath, pressPath, type Lang } from "@/lib/site";
import { FEATURES, COLLABS } from "./PressPage";
import NewsletterForm from "./NewsletterForm";

type L = Record<Lang, string>;
/** Time-limited actions (discount codes etc.). They disappear by themselves after `until`. */
const ACTIONS: { until: string; title: L; text: L; href: string; id: string }[] = [
  {
    id: "annethalea-xmas",
    until: "2026-12-26T00:00:00+01:00",
    title: { nl: "20% korting bij Anne Thaléa", en: "20% off at Anne Thaléa" },
    text: { nl: "Code XMAS20, geldig t/m kerst", en: "Code XMAS20, valid until Christmas" },
    href: "https://annethalea.com",
  },
];

const LINKEDIN = "https://www.linkedin.com/company/147034006/";

export default function LinksPage({ lang }: { lang: Lang }) {
  const nl = lang === "nl";
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  const next = EVENTS.filter((e) => e.id >= today && !e.soldOut).sort((a, b) => a.id.localeCompare(b.id))[0];
  const home = homePath(lang);
  // Visits from here to our own pages are tagged, so the dashboard shows the linktree as their source.
  const own = (path: string, extra = "") => `${path}${path.includes("?") ? "&" : "?"}utm_source=links${extra}`;
  const nextDate = next ? new Date(next.id + "T12:00:00").toLocaleDateString(nl ? "nl-NL" : "en-GB", { weekday: "long", day: "numeric", month: "long" }) : "";
  const actions = ACTIONS.filter((a) => new Date(a.until).getTime() > now);

  const Btn = ({ href, track, children, main, ext }: { href: string; track: string; children: ReactNode; main?: boolean; ext?: boolean }) => (
    <a className={`lk-btn${main ? " lk-main" : ""}`} href={href} data-track={`links:${track}`} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>{children}</a>
  );

  return (
    <main className="lk" lang={lang}>
      <div className="lk-wrap">
        <img className="lk-photo" src="/boanna.jpg" alt="Boanna" width={96} height={96} />
        <p className="lk-logo"><b>women&apos;s meetups</b> <i>in Amsterdam</i></p>
        <p className="lk-sub">{nl ? "Zes meiden aan één tafel. Koffie, goede gesprekken en nieuwe vriendinnen ☕" : "Six women at one table. Coffee, good conversations and new friends ☕"}</p>

        {next && <Btn main href={own(home, `&date=${next.id}#join`)} track="tickets">{nl ? "Pak je plek" : "Grab your seat"} · <span className="lk-cap">{nextDate}</span></Btn>}
        <Btn href={own(nl ? "/nl/match" : "/match")} track="quiz">{nl ? "Doe de quiz: wie past bij jou?" : "Take the quiz: who matches you?"}</Btn>

        {actions.length > 0 && <h2 className="lk-h">{nl ? "Acties" : "Offers"}</h2>}
        {actions.map((a) => <Btn key={a.id} href={a.href} track={`actie:${a.id}`} ext>🎁 {a.title[lang]}<small>{a.text[lang]}</small></Btn>)}

        <h2 className="lk-h">Community</h2>
        <Btn href={WHATSAPP} track="whatsapp" ext>{nl ? "WhatsApp-community" : "WhatsApp community"}</Btn>
        <Btn href={COMMUNITY} track="facebook" ext>{nl ? "Facebook-community" : "Facebook community"}</Btn>

        <h2 className="lk-h">{nl ? "Volg ons" : "Follow us"}</h2>
        <Btn href={`https://www.instagram.com/${INSTAGRAM}`} track="instagram" ext>Instagram</Btn>
        <Btn href={LINKEDIN} track="linkedin" ext>LinkedIn</Btn>
        {BOANNA_SOCIALS.map((s) => <Btn key={s.url} href={s.url} track={`boanna:${s.name.toLowerCase()}`} ext>{nl ? "Boanna op" : "Boanna on"} {s.name}</Btn>)}

        <h2 className="lk-h">{nl ? "In het nieuws & samenwerkingen" : "Press & collaborations"}</h2>
        {FEATURES.map((f) => <Btn key={f.href} href={f.href} track={`pers:${f.name}`} ext>📰 {f.name}<small>{f.cta[lang]}</small></Btn>)}
        {COLLABS.map((c) => <Btn key={c.href} href={c.href} track={`collab:${c.name}`} ext>{c.name}<small>{c.kind[lang]}</small></Btn>)}
        <Btn href={own(pressPath(lang))} track="pers-pagina">{nl ? "Alles over samenwerken" : "All collaborations"}</Btn>
        <Btn href={own(partnerPath(lang))} track="cafes">{nl ? "Heb je een café? Werk met ons samen" : "Got a café? Partner with us"}</Btn>

        <div className="lk-news"><NewsletterForm lang={lang} /></div>
        <p className="lk-foot"><a href={own(home)} data-track="links:website">{nl ? "womensmeetupsinamsterdam.nl" : "womensmeetupsinamsterdam.com"}</a></p>
      </div>
    </main>
  );
}
