import { NextResponse } from "next/server";
import { insert } from "@/lib/supa";
import { COMMUNITY, WHATSAPP } from "@/lib/site";

/** Tracked mail links: /go/<dest>?m=<mail>&c=<code>. Logs one site_events row (type "mail"), then redirects. */
const DEST: Record<string, (base: string, c: string | null, date: string | null) => string> = {
  community: () => COMMUNITY,
  whatsapp: (b) => WHATSAPP || `${b}/community`,
  instagram: () => "https://www.instagram.com/womensmeetupsinamsterdam",
  tiktok: () => "https://www.tiktok.com/@womensmeetupsinamsterdam",
  founder: () => "https://www.instagram.com/boannap",
  // &d=2027-01-10 picks that date in the form straight away (the big "pick your table" button in the mails).
  book: (b, c, date) => { const q = [c ? `code=${encodeURIComponent(c)}` : "", date ? `date=${date}` : ""].filter(Boolean).join("&"); return `${b}/${q ? `?${q}` : ""}#join`; },
  home: (b) => b,
  paage: () => "https://boanna-portfolio.com/links?utm_source=womensmeetups", // Boanna's eigen linkpagina (was paa.ge)
};

export async function GET(req: Request, { params }: { params: Promise<{ dest: string }> }) {
  const { dest } = await params;
  const u = new URL(req.url);
  const nl = (req.headers.get("host") || "").endsWith(".nl");
  const base = nl ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
  const c = (u.searchParams.get("c") || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 30) || null;
  const m = (u.searchParams.get("m") || "mail").replace(/[^a-z0-9-]/gi, "").slice(0, 20);
  // Any tracked link from the newsletter: only to our own sites, our socials or a mail to hello@ (no open redirect).
  const date = /^\d{4}-\d{2}-\d{2}$/.test(u.searchParams.get("d") || "") ? u.searchParams.get("d") : null;
  // In the newsletter c is the issue id, not a discount code: never put it in the form as ?code=.
  let to = (DEST[dest] ?? DEST.home)(base, m === "news" || m === "newsletter" ? null : c, date);
  // The big date button on top of a mail is counted apart from the other book buttons (label "book-top").
  let label = DEST[dest] ? (dest === "book" && u.searchParams.get("l") === "top" ? "book-top" : dest) : "home";
  if (dest === "link") {
    const raw = u.searchParams.get("u") || "";
    const ok = /^mailto:(hello@womensmeetupsinamsterdam\.com)?\?/i.test(raw) || /^https:\/\/((www\.)?instagram\.com|(www\.)?facebook\.com|(www\.)?linkedin\.com|(www\.)?tiktok\.com|womensmeetupsinamsterdam\.(nl|com)|(www\.)?annethalea\.com|apps\.apple\.com|chat\.whatsapp\.com)(\/|$)/i.test(raw);
    to = ok ? raw : base;
    label = (u.searchParams.get("l") || "link").replace(/[^a-z0-9-]/gi, "").slice(0, 24);
  }
  // Newsletter readers who land on our own site get a tag, so the dashboard can show how they scroll and click there.
  if (m === "news" && /^https:\/\/womensmeetupsinamsterdam\.(nl|com)/.test(to)) {
    const [main, hash] = to.split("#");
    to = `${main}${main.includes("?") ? "&" : "?"}utm_source=newsletter&utm_campaign=${c || "news"}${hash ? `#${hash}` : ""}`;
  }
  const ua = req.headers.get("user-agent") || "";
  if (!/bot|crawl|spider|preview|scan|proofpoint|mimecast|barracuda|googleimageproxy/i.test(ua)) {
    if (dest === "paage") await insert("site_events", [{ type: "click", label: `paage:${m}`, path: "/me", lang: nl ? "nl" : "en", device: /mobi|iphone|android/i.test(ua) ? "mobile" : "desktop", ref: m, utm: `paage_${m}` }]).catch(() => null);
    else await insert("site_events", [{ type: "mail", label: `${m}:${label}`, variant: c, path: `/go/${dest}`, lang: nl ? "nl" : "en",
      device: /mobi|iphone|android/i.test(ua) ? "mobile" : "desktop", ref: "mail", utm: `mail_${m}` }]).catch(() => null);
  }
  return to.startsWith("mailto:") ? new NextResponse(null, { status: 302, headers: { Location: to } }) : NextResponse.redirect(to, 302);
}
