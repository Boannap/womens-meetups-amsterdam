import Link from "next/link";
import TopLink from "./TopLink";
import { BUSINESS, dict, homePath, hostPath, partnerPath, pressPath, contactPath, guidelinesPath, privacyPath, EMAIL, INSTAGRAM, TIKTOK, COMMUNITY, WHATSAPP, type Lang } from "@/lib/site";
import { Icon } from "./SvgDefs";
import { LANDINGS, LANDING_ROUTES, type LandingKey } from "@/lib/landings";
import { pubPath } from "@/lib/site";
import NewsletterForm from "./NewsletterForm";
import CommunityJoin from "./CommunityJoin";

export default function Footer({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const home = homePath(lang);
  const a = (hash: string) => (home === "/" ? `/${hash}` : `${home}${hash}`);
  return (
    <footer>
      <div className="wrap">
        <div className="ft">
          <div>
            <Link className="logo" href={home}>
              <b>women&apos;s meetups</b>
              <Icon id="heart" style={{ color: "var(--tomato)" }} />
              <i>in Amsterdam</i>
            </Link>
            <p style={{ marginTop: 14, maxWidth: "30ch" }}>{t.ft_tag}</p>
          </div>
          <div>
            <h4>{t.ft_explore}</h4>
            <ul>
              <li><a href={a("#meetups")}>{t.nav_meetups}</a></li>
              <li><a href={a("#looking-forward")}>{t.nav_exp}</a></li>
              <li><a href={a("#how")}>{t.nav_how}</a></li>
              <li><TopLink href={hostPath(lang)}>{t.b_founder}</TopLink></li>
              <li><a href={a("#faq")}>{t.nav_faq}</a></li>
              <li><TopLink className="ft-partner" href={partnerPath(lang)}>☕ {lang === "nl" ? "Voor cafés: samenwerken" : "For cafés: partner with us"} →</TopLink></li>
              <li><TopLink href={pressPath(lang)}>{lang === "nl" ? "In het nieuws & samenwerkingen" : "Press & collaborations"}</TopLink></li>
            </ul>
          </div>
          <div>
            <h4>{t.ft_legal}</h4>
            <ul>
              <li><a href={`${privacyPath(lang)}#top`}>{t.ft_privacy}</a></li>
              <li><a href={`${privacyPath(lang)}#cancellation`}>{t.ft_terms}</a></li>
              <li><Link href={guidelinesPath(lang)}>{lang === "nl" ? "Huisregels" : "Table guidelines"}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{t.ft_follow}</h4>
            <ul>
              <li><span className="ft-k">Instagram:</span><a className="handle" href={`https://www.instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener">{splitAmsterdam(`@${INSTAGRAM}`)}</a></li>
              <li><span className="ft-k">Community:</span><a className="handle" href={WHATSAPP} target="_blank" rel="noopener">WhatsApp</a> · <a className="handle" href={COMMUNITY} target="_blank" rel="noopener">Facebook</a></li>
              <li><span className="ft-k">{t.ft_contact}:</span><Link className="handle" href={contactPath(lang)}>{splitAmsterdam(EMAIL)}</Link></li>
            </ul>
            <div className="ft-icons">
              <a href={`https://www.instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg></a>
              <TopLink href={contactPath(lang)} aria-label={lang === "nl" ? "Contactformulier" : "Contact form"}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></TopLink>
              <a href={WHATSAPP} target="_blank" rel="noopener" aria-label={lang === "nl" ? "WhatsApp-community" : "WhatsApp community"} data-track="footer:whatsapp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M9 8.5c.2-.4.6-.5.9-.4l.6 1.4c.1.3 0 .5-.2.7l-.4.4c.5 1 1.3 1.8 2.4 2.4l.4-.4c.2-.2.5-.3.7-.2l1.4.6c.2.2.2.6-.1 1-.6.7-1.5.9-2.4.5A8 8 0 0 1 8.8 11c-.4-.9-.3-1.8.2-2.5z" fill="currentColor"/></svg></a>
              <a href={COMMUNITY} target="_blank" rel="noopener" aria-label={lang === "nl" ? "Facebook-community" : "Facebook community"}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M15.5 7.5h-1.7c-1.3 0-2 .8-2 2V21M9.5 13h5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></a>
              <a href={TIKTOK} target="_blank" rel="noopener" aria-label="TikTok" data-track="footer:tiktok"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 3.34-2.49V9.66a5.69 5.69 0 0 0-.75-.05A5.69 5.69 0 0 0 4.17 15.3 5.69 5.69 0 0 0 9.86 21a5.69 5.69 0 0 0 5.69-5.69V9.01a7.33 7.33 0 0 0 4.28 1.37V7.32a4.28 4.28 0 0 1-3.23-1.5z"/></svg></a>
              <a href="https://www.linkedin.com/company/147034006/" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M8 10.5V17M8 7.2v.1M11.5 17v-6.5M11.5 13.2c0-1.6 1.1-2.7 2.5-2.7s2.4 1 2.4 2.7V17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></a>
            </div>
          </div>
        </div>
        <NewsletterForm lang={lang} />
        <div className="ft-join">
          <p className="ft-join-t">{lang === "nl" ? "Join onze community 💛" : "Join our community 💛"}</p>
          <CommunityJoin lang={lang} />
        </div>
        <nav className="ft-seo" aria-label={lang === "nl" ? "Meer over meetups" : "More about the meetups"}>
          {(Object.keys(LANDINGS) as LandingKey[]).map((k) => <Link key={k} href={pubPath(lang, LANDING_ROUTES[k][lang])}>{LANDINGS[k][lang].nav}</Link>)}
        </nav>
        <div className="copy">
          <span>© {new Date().getFullYear()} Women&apos;s Meetups in Amsterdam</span>
          <span>KvK {BUSINESS.kvk} · {lang === "nl" ? "btw" : "VAT"} {BUSINESS.vat} · {BUSINESS.city}</span>
        </div>
      </div>
    </footer>
  );
}

/** Long handles may only wrap right before "amsterdam": "hello@womensmeetupsin" / "amsterdam.nl". */
function splitAmsterdam(text: string) {
  const i = text.lastIndexOf("amsterdam");
  if (i <= 0) return text;
  return (<>{text.slice(0, i)}<wbr />{text.slice(i)}</>);
}
