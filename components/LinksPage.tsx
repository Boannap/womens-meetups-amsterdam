import type { ReactNode } from "react";
import { EVENTS, INSTAGRAM, TIKTOK, COMMUNITY, WHATSAPP, BOANNA_SOCIALS, homePath, partnerPath, pressPath, type Lang } from "@/lib/site";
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

/** Short quotes from our first meetup (approved, quote_ok). */
const REVIEWS: { name: string; text: L }[] = [
  { name: "Caro, 24", text: { nl: "Echt gegierd met z'n allen, voelde alsof we elkaar al veel langer kenden!", en: "We laughed so much, it felt like we'd known each other for ages!" } },
  { name: "Enya, 24", text: { nl: "Alle meiden waren een goede match, waardoor er een goede sfeer ontstond!", en: "All the girls were a great match, which made for a really good vibe!" } },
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
/** Real brand logos (official shapes and colours) for the socials. */
const BRAND: Record<string, ReactNode> = {
  tt: <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="#111" d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 3.34-2.49V9.66a5.69 5.69 0 0 0-.75-.05A5.69 5.69 0 0 0 4.17 15.3 5.69 5.69 0 0 0 9.86 21a5.69 5.69 0 0 0 5.69-5.69V9.01a7.33 7.33 0 0 0 4.28 1.37V7.32a4.28 4.28 0 0 1-3.23-1.5z"/></svg>,
  wa: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#25D366" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" /></svg>,
  fb: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#0866FF" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" /></svg>,
  in: <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>,
  ig: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><defs><radialGradient id="igg" cx="30%" cy="107%" r="150%"><stop offset="0" stopColor="#fdf497" /><stop offset=".05" stopColor="#fdf497" /><stop offset=".45" stopColor="#fd5949" /><stop offset=".6" stopColor="#d6249f" /><stop offset=".9" stopColor="#285AEB" /></radialGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#igg)" /><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" /><circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="1.8" /><circle cx="16.3" cy="7.7" r="1" fill="#fff" /></svg>,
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

  const Btn = ({ href, track, icon, brand, children, sub, main, ext }: { href: string; track: string; icon?: keyof typeof P; brand?: keyof typeof BRAND; children: ReactNode; sub?: ReactNode; main?: boolean; ext?: boolean }) => (
    <a className={`lk-btn${main ? " lk-main" : ""}`} href={href} data-track={`links:${track}`} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>
      <span className={`lk-ico${brand ? " lk-brand" : ""}`}>{brand ? BRAND[brand] : <Ico n={icon!} />}</span>
      <span className="lk-txt"><span className="lk-cap">{children}</span>{sub && <small>{sub}</small>}</span>
      <span className="lk-go"><Ico n="arrow" /></span>
    </a>
  );
  const H = ({ children }: { children: ReactNode }) => <h2 className="lk-h"><span>{children}</span></h2>;

  return (
    <main className="lk" lang={lang}>
      <div className="lk-bg" aria-hidden="true"><i /><i /><i /></div>
      <div className="lk-wrap">
        <div className="lk-avatar"><img src="/meetups/links-hero.jpg" alt={nl ? "Zes meiden aan één tafel aan de gracht" : "Six women at one table by the canal"} width={120} height={120} /></div>
        <p className="lk-logo"><b>women&apos;s meetups</b> <i>in Amsterdam</i></p>
        <p className="lk-sub">{nl ? "Zes meiden aan één tafel. Koffie, goede gesprekken en nieuwe vriendinnen ☕" : "Six women at one table. Coffee, good conversations and new friends ☕"}</p>
        <nav className="lk-soc" aria-label={nl ? "Socials" : "Socials"}>
          <a href={`https://www.instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener" data-track="links:icon-instagram" aria-label="Instagram">{BRAND.ig}</a>
          <a href={WHATSAPP} target="_blank" rel="noopener" data-track="links:icon-whatsapp" aria-label="WhatsApp">{BRAND.wa}</a>
          <a href={COMMUNITY} target="_blank" rel="noopener" data-track="links:icon-facebook" aria-label="Facebook">{BRAND.fb}</a>
          <a href={TIKTOK} target="_blank" rel="noopener" data-track="links:icon-tiktok" aria-label="TikTok">{BRAND.tt}</a>
          <a href={LINKEDIN} target="_blank" rel="noopener" data-track="links:icon-linkedin" aria-label="LinkedIn">{BRAND.in}</a>
          <a href={own(home)} data-track="links:icon-website" aria-label="Website"><Ico n="web" /></a>
        </nav>

        <H>{nl ? "Komende meetups" : "Upcoming meetups"}</H>
        {upcoming.map((e) => e.soldOut
          ? <Btn key={e.id} icon="cal" href={own(home, `&date=${e.id}#join`)} track={`tickets:${e.id}`} sub={nl ? "Vol, zet je op de wachtlijst" : "Full, join the waitlist"}>{fmt(e.id)}</Btn>
          : <Btn key={e.id} main icon="cal" href={own(home, `&date=${e.id}#join`)} track={`tickets:${e.id}`} sub={e.window ? (nl ? `start tussen ${e.window[0]} en ${e.window[1]} · pak je plek` : `starts ${e.window[0]} to ${e.window[1]} · grab your seat`) : (nl ? "10:30 tot 12:30 · pak je plek" : "10:30 to 12:30 · grab your seat")}>{e.badge ? `${e.badge[lang]} · ` : ""}{fmt(e.id)}</Btn>)}
        <Btn icon="q" href={own(home, "#how")} track="hoe-werkt-het">{nl ? "Hoe werkt het?" : "How does it work?"}</Btn>

        <div className="lk-revs">
          {REVIEWS.map((r) => <figure key={r.name} className="lk-rev"><span aria-hidden="true">★★★★★</span><blockquote>“{r.text[lang]}”</blockquote><figcaption>{r.name}</figcaption></figure>)}
        </div>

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
        <Btn brand="wa" href={WHATSAPP} track="whatsapp" ext sub={nl ? "Kletsen, afspreken, kamers en tips" : "Chats, plans, rooms and tips"}>{nl ? "WhatsApp-community" : "WhatsApp community"}</Btn>
        <Btn brand="fb" href={COMMUNITY} track="facebook" ext>{nl ? "Facebook-community" : "Facebook community"}</Btn>
        <Btn icon="star" href={`/review?src=links${nl ? "" : "&l=en"}`} track="review">{nl ? "Was je erbij? Schrijf een review" : "Joined a table? Write a review"}</Btn>

        <H>{nl ? "De founder" : "The founder"}</H>
        <a className="lk-founder" href={ig.url} target="_blank" rel="noopener" data-track="links:boanna:instagram">
          <img src="/links-boanna.jpg" alt="Boanna" width={64} height={64} />
          <span className="lk-txt"><b>Boanna</b><small>{nl ? "Founder & host · " : "Founder & host · "}{ig.handle}</small></span>
          <span className="lk-follow">{BRAND.ig} {nl ? "Volg" : "Follow"}</span>
        </a>

        <H>{nl ? "Collabs & in het nieuws" : "Collabs & press"}</H>
        {COLLABS.map((c) => (
          <a key={c.href} className="lk-collab" href={c.href} target="_blank" rel="noopener" data-track={`links:collab:${c.name}`}>
            <span className="lk-tag lk-tag-pink"><Ico n="heart" /> collab</span>
            <b>{c.name}</b><small>{c.kind[lang]}</small>
          </a>
        ))}
        {FEATURES.map((f) => <Btn key={f.href} icon="news" href={f.href} track={`pers:${f.name}`} ext sub={f.cta[lang]}>{f.name}</Btn>)}
        <Btn brand="tt" href={TIKTOK} track="tiktok" ext>TikTok</Btn>
        <Btn brand="in" href={LINKEDIN} track="linkedin" ext>LinkedIn</Btn>
        <Btn icon="shop" href={own(partnerPath(lang))} track="cafes">{nl ? "Heb je een café? Werk met ons samen" : "Got a café? Partner with us"}</Btn>
        <Btn icon="heart" href={own(pressPath(lang))} track="pers-pagina">{nl ? "Alles over samenwerken" : "All collaborations"}</Btn>

        <div className="lk-news"><NewsletterForm lang={lang} /></div>
        <p className="lk-foot"><a href={own(home)} data-track="links:website">{nl ? "womensmeetupsinamsterdam.nl" : "womensmeetupsinamsterdam.com"}</a></p>
      </div>
    </main>
  );
}
