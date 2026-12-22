import type { ReactNode } from "react";
import { EVENTS, INSTAGRAM, COMMUNITY, WHATSAPP, BOANNA_SOCIALS, homePath, partnerPath, pressPath, type Lang } from "@/lib/site";
import { FEATURES, COLLABS } from "./PressPage";
import NewsletterForm from "./NewsletterForm";

type L = Record<Lang, string>;
/** Time-limited actions (discount codes etc.). They disappear by themselves after `until`. */
const ACTIONS: { until: string; title: L; text: L; href: string; id: string; code: string }[] = [
  {
    id: "annethalea-xmas",
    until: "2026-12-26T00:00:00+01:00",
    title: { nl: "20% korting bij Anne Thaléa", en: "20% off at Anne Thaléa" },
    text: { nl: "Code XMAS20, geldig t/m kerst", en: "Code XMAS20, valid until Christmas" },
    href: "https://annethalea.com", code: "XMAS20",
  },
  {
    id: "cyclechef-meetup",
    until: "2099-12-31T00:00:00+01:00", // tijdelijke actie, einddatum nog onbekend
    title: { nl: "2 weken gratis CycleChef", en: "2 weeks free CycleChef" },
    text: { nl: "Tijdelijke actie · code MEETUP · eten op het ritme van je cyclus · alleen iPhone", en: "Limited-time offer · code MEETUP · eat in sync with your cycle · iPhone only" },
    href: "https://apps.apple.com/redeem?ctx=offercodes&id=6824001038&code=MEETUP", code: "MEETUP",
  },
];

const LINKEDIN = "https://www.linkedin.com/company/147034006/";

/** Small line icons (stroke = currentColor), so every button gets a clear symbol. */
const P: Record<string, ReactNode> = {
  cal: <><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  cup: <><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" /><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1 1 1.5 1 2.5M12 3.5c0 1 1 1.5 1 2.5" /></>,
  wa: <><path d="M4 20l1.3-3.8A8 8 0 1 1 8 19Z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2-1.5 1Z" /></>,
  fb: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><path d="M14.5 8h-1.5a2 2 0 0 0-2 2v10M9 13h5.5" /></>,
  ig: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="3.8" /><circle cx="17" cy="7" r=".6" fill="currentColor" /></>,
  in: <><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13a2.5 2.5 0 0 1 5 0v3" /></>,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z" />,
  news: <><rect x="3.5" y="4.5" width="14" height="15" rx="2" /><path d="M17.5 8.5h3v9a2 2 0 0 1-4 0M7 9h7M7 12.5h7M7 16h4" /></>,
  heart: <path d="M12 19.5s-7.5-4.3-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.3-7.5 9.6-7.5 9.6Z" />,
  shop: <><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5h16v1a3 3 0 0 1-5.3 2 3 3 0 0 1-5.4 0A3 3 0 0 1 4 10.5Z" /><path d="M5.5 13v6.5h13V13" /></>,
  q: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4M12 16.6v.1" /></>,
  web: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17" /></>,
  arrow: <path d="M9 6l6 6-6 6" />,
  gift: <><rect x="4" y="9" width="16" height="11" rx="2" /><path d="M3.5 9h17M12 9v11M12 9c-1.5-4-5.5-4-5.5-1.5S10 9 12 9c1.5-4 5.5-4 5.5-1.5S14 9 12 9" /></>,
};
const Ico = ({ n }: { n: keyof typeof P }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>;

export default function LinksPage({ lang }: { lang: Lang }) {
  const nl = lang === "nl";
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = EVENTS.filter((e) => e.id >= today).sort((a, b) => a.id.localeCompare(b.id));
  const home = homePath(lang);
  // Visits from here to our own pages are tagged, so the dashboard shows the linktree as their source.
  const own = (path: string, extra = "") => `${path}${path.includes("?") ? "&" : "?"}utm_source=links${extra}`;
  const fmt = (id: string) => new Date(id + "T12:00:00").toLocaleDateString(nl ? "nl-NL" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
  const actions = ACTIONS.filter((a) => new Date(a.until).getTime() > now);
  const ig = BOANNA_SOCIALS.find((x) => x.name === "Instagram")!;

  const Btn = ({ href, track, icon, children, sub, main, ext }: { href: string; track: string; icon: keyof typeof P; children: ReactNode; sub?: ReactNode; main?: boolean; ext?: boolean }) => (
    <a className={`lk-btn${main ? " lk-main" : ""}`} href={href} data-track={`links:${track}`} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>
      <span className="lk-ico"><Ico n={icon} /></span>
      <span className="lk-txt"><span className="lk-cap">{children}</span>{sub && <small>{sub}</small>}</span>
      <span className="lk-go"><Ico n="arrow" /></span>
    </a>
  );
  const H = ({ children }: { children: ReactNode }) => <h2 className="lk-h"><span>{children}</span></h2>;

  return (
    <main className="lk" lang={lang}>
      <div className="lk-bg" aria-hidden="true"><i /><i /><i /></div>
      <div className="lk-wrap">
        <div className="lk-avatar"><img src="/meetups/links-hero.jpg" alt={nl ? "Meiden aan tafel bij een meetup" : "Women at a meetup table"} width={120} height={120} /></div>
        <p className="lk-logo"><b>women&apos;s meetups</b> <i>in Amsterdam</i></p>
        <p className="lk-sub">{nl ? "Zes meiden aan één tafel. Koffie, goede gesprekken en nieuwe vriendinnen ☕" : "Six women at one table. Coffee, good conversations and new friends ☕"}</p>
        <nav className="lk-soc" aria-label={nl ? "Socials" : "Socials"}>
          <a href={`https://www.instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener" data-track="links:icon-instagram" aria-label="Instagram"><Ico n="ig" /></a>
          <a href={WHATSAPP} target="_blank" rel="noopener" data-track="links:icon-whatsapp" aria-label="WhatsApp"><Ico n="wa" /></a>
          <a href={COMMUNITY} target="_blank" rel="noopener" data-track="links:icon-facebook" aria-label="Facebook"><Ico n="fb" /></a>
          <a href={LINKEDIN} target="_blank" rel="noopener" data-track="links:icon-linkedin" aria-label="LinkedIn"><Ico n="in" /></a>
          <a href={own(home)} data-track="links:icon-website" aria-label="Website"><Ico n="web" /></a>
        </nav>

        <H>{nl ? "Komende meetups" : "Upcoming meetups"}</H>
        {upcoming.map((e) => e.soldOut
          ? <Btn key={e.id} icon="cal" href={own(home, `&date=${e.id}#join`)} track={`tickets:${e.id}`} sub={nl ? "Vol, zet je op de wachtlijst" : "Full, join the waitlist"}>{fmt(e.id)}</Btn>
          : <Btn key={e.id} main icon="cal" href={own(home, `&date=${e.id}#join`)} track={`tickets:${e.id}`} sub={nl ? "10:30 tot 12:30 · pak je plek" : "10:30 to 12:30 · grab your seat"}>{e.badge ? `${e.badge[lang]} · ` : ""}{fmt(e.id)}</Btn>)}
        <Btn icon="q" href={own(home, "#how")} track="hoe-werkt-het">{nl ? "Hoe werkt het?" : "How does it work?"}</Btn>

        {actions.length > 0 && <H>{nl ? "Acties voor jou" : "Offers for you"}</H>}
        {actions.map((a) => (
          <a key={a.id} className="lk-deal" href={a.href} target="_blank" rel="noopener" data-track={`links:actie:${a.id}`}>
            <span className="lk-tag"><Ico n="gift" /> {nl ? "actie" : "offer"}</span>
            <b>{a.title[lang]}</b>
            <small>{a.text[lang]}</small>
            <span className="lk-code">{a.code}</span>
          </a>
        ))}

        <H>Community</H>
        <Btn icon="wa" href={WHATSAPP} track="whatsapp" ext sub={nl ? "Kletsen, afspreken, kamers en tips" : "Chats, plans, rooms and tips"}>{nl ? "WhatsApp-community" : "WhatsApp community"}</Btn>
        <Btn icon="fb" href={COMMUNITY} track="facebook" ext>{nl ? "Facebook-community" : "Facebook community"}</Btn>
        <Btn icon="star" href={`/review?src=links${nl ? "" : "&l=en"}`} track="review">{nl ? "Was je erbij? Schrijf een review" : "Joined a table? Write a review"}</Btn>

        <H>{nl ? "De founder" : "The founder"}</H>
        <a className="lk-founder" href={ig.url} target="_blank" rel="noopener" data-track="links:boanna:instagram">
          <img src="/mail/news/2026-12-17-boanna.jpg" alt="Boanna" width={64} height={64} />
          <span className="lk-txt"><b>Boanna</b><small>{nl ? "Founder & host · " : "Founder & host · "}{ig.handle}</small></span>
          <span className="lk-follow"><Ico n="ig" /> {nl ? "Volg" : "Follow"}</span>
        </a>

        <H>{nl ? "Collabs & in het nieuws" : "Collabs & press"}</H>
        {COLLABS.map((c) => (
          <a key={c.href} className="lk-collab" href={c.href} target="_blank" rel="noopener" data-track={`links:collab:${c.name}`}>
            <span className="lk-tag lk-tag-pink"><Ico n="heart" /> collab</span>
            <b>{c.name}</b><small>{c.kind[lang]}</small>
          </a>
        ))}
        {FEATURES.map((f) => <Btn key={f.href} icon="news" href={f.href} track={`pers:${f.name}`} ext sub={f.cta[lang]}>{f.name}</Btn>)}
        <Btn icon="in" href={LINKEDIN} track="linkedin" ext>LinkedIn</Btn>
        <Btn icon="shop" href={own(partnerPath(lang))} track="cafes">{nl ? "Heb je een café? Werk met ons samen" : "Got a café? Partner with us"}</Btn>
        <Btn icon="heart" href={own(pressPath(lang))} track="pers-pagina">{nl ? "Alles over samenwerken" : "All collaborations"}</Btn>

        <div className="lk-news"><NewsletterForm lang={lang} /></div>
        <p className="lk-foot"><a href={own(home)} data-track="links:website">{nl ? "womensmeetupsinamsterdam.nl" : "womensmeetupsinamsterdam.com"}</a></p>
      </div>
    </main>
  );
}
