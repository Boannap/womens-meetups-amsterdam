import NewsletterForm from "./NewsletterForm";
import JoinedBanner from "./JoinedBanner";
import { homePath, type Lang } from "@/lib/site";

/** Simple page to share in the WhatsApp community: sign up for Sunday Sips. */
export default function NewsletterPage({ lang }: { lang: Lang }) {
  const nl = lang === "nl";
  return (
    <main className="lk" lang={lang}>
      <div className="lk-bg" aria-hidden="true"><i /><i /><i /></div>
      <div className="lk-wrap">
        <div className="lk-avatar"><img src="/meetups/links-hero.jpg" alt={nl ? "Zes meiden aan één tafel aan de gracht" : "Six women at one table by the canal"} width={120} height={120} /></div>
        <p className="lk-logo"><b>Sunday Sips</b> <i>{nl ? "onze nieuwsbrief" : "our newsletter"}</i></p>
        <p className="lk-sub">{nl ? "Elke week een warm mailtje: als eerste de nieuwe data, leuke plekjes in Amsterdam, de vraag van de week en kortingen van onze collabs ☕" : "A warm e-mail every week: new dates first, lovely spots in Amsterdam, the question of the week and discounts from our collabs ☕"}</p>
        <JoinedBanner nl={nl} />
        <div className="lk-news"><NewsletterForm lang={lang} source="whatsapp" /></div>
        <p className="lk-foot"><a href={`${homePath(lang)}?utm_source=newsletter-page`}>{nl ? "womensmeetupsinamsterdam.nl" : "womensmeetupsinamsterdam.com"}</a></p>
      </div>
    </main>
  );
}
