import Link from "next/link";
import { homePath, partnerPath, contactPath, pressPath, EMAIL, type Lang } from "@/lib/site";
import Header from "./Header";
import Footer from "./Footer";
import JsonLd from "./JsonLd";

type L = Record<Lang, string>;
type Item = { name: string; kind: L; text: L; href: string; cta: L };

/** Add new articles, listings and collaborations here (newest first). */
export const FEATURES: Item[] = [
  {
    name: "Get Around Amsterdam",
    kind: { nl: "Artikel", en: "Article" },
    text: {
      nl: "De Amsterdam-gids Get Around Amsterdam schreef over onze Table of Six: zes meiden aan één tafel, gematcht op persoonlijkheid, met een host en vragenkaartjes.",
      en: "The Amsterdam guide Get Around Amsterdam wrote about our Table of Six: six women at one table, matched on personality, with a host and question cards.",
    },
    href: "https://getaroundamsterdam.com/womens-meetups-amsterdam",
    cta: { nl: "Lees het artikel", en: "Read the article" },
  },
];

export const COLLABS: Item[] = [
  {
    name: "Anne Thaléa",
    kind: { nl: "Sieraden", en: "Jewellery" },
    text: {
      nl: "Stainless steel sieraden van twee vriendinnen uit Amsterdam. Verkleuren niet bij zwemmen of douchen, dus je houdt ze echt altijd om.",
      en: "Stainless steel jewellery by two friends from Amsterdam. Doesn’t tarnish when you swim or shower, so you can truly keep it on.",
    },
    href: "https://annethalea.com",
    cta: { nl: "Bekijk de sieraden", en: "See the jewellery" },
  },
  {
    name: "CycleChef",
    kind: { nl: "App: eten op het ritme van je cyclus", en: "App: eat in sync with your cycle" },
    text: {
      nl: "Een app die je vertelt wat je in elke fase van je cyclus het beste kunt eten, met maaltijdplanner en scanner. Tijdelijke actie: onze meiden krijgen 2 weken gratis met de code MEETUP.",
      en: "An app that tells you what to eat in every phase of your cycle, with a meal planner and scanner. Limited-time offer: our members get 2 weeks free with the code MEETUP.",
    },
    href: "https://apps.apple.com/redeem?ctx=offercodes&id=6824001038&code=MEETUP",
    cta: { nl: "Probeer 2 weken gratis", en: "Try 2 weeks free" },
  },
];

const T = {
  nl: {
    meta_title: "In het nieuws & samenwerkingen | Women's Meetups in Amsterdam",
    meta_desc: "Waar Women's Meetups in Amsterdam is verschenen en met wie we samenwerken. Ook een café, merk, blog of eventsite? Werk met ons samen.",
    kicker: "In het nieuws & samenwerkingen",
    h1: "Over ons & met ons",
    intro: "Hier vind je waar we verschenen zijn en met welke lieve Amsterdamse merken en plekken we samenwerken.",
    f_t: "Over ons geschreven",
    c_t: "Samenwerkingen",
    w_t: "Samenwerken?",
    w_cafe: "Heb je een café? Bekijk de pakketten",
    w_brand: "Merk, blog, gids of eventsite? Mail me",
    w_embed: "Tickets op jouw site zetten? Kopieer dit stukje code:",
    back: "Terug naar de meetups",
  },
  en: {
    meta_title: "Press & collaborations | Women's Meetups in Amsterdam",
    meta_desc: "Where Women's Meetups in Amsterdam has been featured and who we work with. A café, brand, blog or events site too? Let’s collaborate.",
    kicker: "Press & collaborations",
    h1: "About us & with us",
    intro: "Here you’ll find where we’ve been featured and the lovely Amsterdam brands and places we work with.",
    f_t: "Written about us",
    c_t: "Collaborations",
    w_t: "Want to work together?",
    w_cafe: "Got a café? See the packages",
    w_brand: "Brand, blog, guide or events site? E-mail me",
    w_embed: "Want our tickets on your site? Copy this snippet:",
    back: "Back to the meetups",
  },
} as const;
export const PRESS = T;

function Cards({ items, lang }: { items: Item[]; lang: Lang }) {
  return (
    <div className="pr-cards">
      {items.map((x) => (
        <a key={x.href} className="pr-card" href={x.href} target="_blank" rel="noopener" data-track={`press:${x.name}`}>
          <span className="pr-kind">{x.kind[lang]}</span>
          <h3>{x.name}</h3>
          <p>{x.text[lang]}</p>
          <span className="pr-cta">{x.cta[lang]} →</span>
        </a>
      ))}
    </div>
  );
}

export default function PressPage({ lang }: { lang: Lang }) {
  const t = T[lang];
  const snippet = `<div class="wma-tickets" data-lang="${lang}" data-src="jouw-site"></div>\n<script src="https://womensmeetupsinamsterdam.nl/embed.js" async></script>`;
  return (
    <div lang={lang}>
      <Header lang={lang} alt={pressPath(lang === "nl" ? "en" : "nl", lang)} />
      <main className="partner press">
        <section className="sec pt-hero">
          <div className="wrap">
            <span className="kicker">{t.kicker}</span>
            <h1 className="title pt-h1">{t.h1}</h1>
            <p className="pt-intro">{t.intro}</p>
          </div>
        </section>
        <section className="sec">
          <div className="wrap">
            <h2 className="title">{t.f_t}</h2>
            <Cards items={FEATURES} lang={lang} />
          </div>
        </section>
        <section className="sec">
          <div className="wrap">
            <h2 className="title">{t.c_t}</h2>
            <Cards items={COLLABS} lang={lang} />
          </div>
        </section>
        <section className="sec">
          <div className="wrap">
            <h2 className="title">{t.w_t}</h2>
            <div className="pt-why">
              <div><h3>☕ Café</h3><p><Link href={partnerPath(lang)}>{t.w_cafe} →</Link></p></div>
              <div><h3>💌 {lang === "nl" ? "Merk of blog" : "Brand or blog"}</h3><p><Link href={contactPath(lang)}>{t.w_brand} →</Link><br /><span className="pr-mail">{EMAIL}</span></p></div>
            </div>
            <p className="pr-embed-t">{t.w_embed}</p>
            <pre className="pr-embed">{snippet}</pre>
            <p style={{ marginTop: 28 }}><Link href={homePath(lang)} className="btn btn-ghost">{t.back}</Link></p>
          </div>
        </section>
      </main>
      <Footer lang={lang} />
      <JsonLd lang={lang} />
    </div>
  );
}
