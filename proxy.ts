import { NextResponse, type NextRequest } from "next/server";
import { nextTable } from "@/lib/nextTable";

/**
 * womensmeetupsinamsterdam.nl shows the Dutch pages without the /nl prefix (/ -> /nl, /founder -> /nl/founder).
 * womensmeetupsinamsterdam.com shows the English pages; old /nl links there move to the .nl domain.
 * Other hosts (vercel.app, previews) keep the plain /, /nl routing.
 */
const NL_HOST = /(^|\.)womensmeetupsinamsterdam\.nl$/;
const COM_HOST = /(^|\.)womensmeetupsinamsterdam\.com$/;

export async function proxy(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const { pathname, search } = req.nextUrl;
  const nlPath = pathname === "/nl" || pathname.startsWith("/nl/");

  // Short links for bios, posts and stories, so every visit is counted under the right source: /ig, /ig-story, /ig-dm, /li, /li-post, /fb-post, /wa.
  const SHORT: Record<string, string> = { "/ig": "utm_source=instagram&utm_campaign=bio", "/wa": "utm_source=whatsapp&utm_campaign=share", "/ig-story": "utm_source=instagram&utm_campaign=story", "/ig-dm": "utm_source=instagram&utm_campaign=dm", "/boanna": "utm_source=boanna_paage&utm_campaign=bio", "/boanna-ig": "utm_source=boanna_instagram&utm_campaign=bio" };
  // Facebook links go straight to the form, with the next open date already picked (Facebook gave visits but no form starts via the homepage).
  // /fb and /nl/fb for the page, /fbgroep and /nl/fbgroep (old: /fbg) for the community group.
  // LinkedIn too (Boanna 30 Dec 2026): /li (page, agenda) and /li-post, and /fb-post, all straight to the form.
  const fb = pathname.match(/^\/(nl\/)?(fb|fbgroep|fbg|fb-post|li|li-post)\/?$/i);
  if (fb) {
    const nl = !!fb[1] || NL_HOST.test(host);
    const next = await nextTable();
    const k = fb[2].toLowerCase();
    const src = k.startsWith("li") ? "linkedin" : "facebook";
    const camp = k === "fb" || k === "li" ? "page" : k.endsWith("-post") ? "post" : "group";
    const q = `${next ? `date=${next.id}&` : ""}utm_source=${src}&utm_medium=social&utm_campaign=${camp}`;
    if (nl && COM_HOST.test(host)) return NextResponse.redirect(`https://womensmeetupsinamsterdam.nl/?${q}#join`, 307);
    const url = req.nextUrl.clone();
    url.pathname = nl && !NL_HOST.test(host) ? "/nl" : "/"; url.search = `?${q}`; url.hash = "join";
    return NextResponse.redirect(url, 307);
  }
  if (SHORT[pathname.replace(/\/$/, "")]) {
    const url = req.nextUrl.clone();
    url.pathname = "/"; url.search = `?${SHORT[pathname.replace(/\/$/, "")]}`;
    return NextResponse.redirect(url, 307);
  }

  // Boanna's own link page (boanna-portfolio.com/links), counted per source: /me/fb, /me/ig, /me/li, /me/tt, /me/yt ...
  const me = pathname.match(/^\/(?:nl\/)?me(?:\/([a-z0-9-]{1,20}))?\/?$/i);
  if (me) { const url = req.nextUrl.clone(); url.pathname = "/go/paage"; url.search = `?m=${(me[1] || "direct").toLowerCase()}`; return NextResponse.rewrite(url); }
  // /community is now a page with the WhatsApp and Facebook community buttons (app/(en)/community, app/(nl)/nl/community).

  // Mediakit voor cafés (NL en EN in één pdf): womensmeetupsinamsterdam.nl/mediakit en .com/mediakit.
  if (/^\/(nl\/)?(mediakit|media-kit)\/?$/.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = "/mediakit.pdf"; url.search = "";
    return NextResponse.redirect(url, 307);
  }

  const nlHeaders = () => { const h = new Headers(req.headers); h.set("x-wma-lang", "nl"); return { request: { headers: h } }; };

  if (NL_HOST.test(host)) {
    const url = req.nextUrl.clone();
    if (nlPath) {
      url.pathname = pathname.slice(3) || "/";
      return NextResponse.redirect(url, 308);
    }
    url.pathname = "/nl" + (pathname === "/" ? "" : pathname);
    return NextResponse.rewrite(url, nlHeaders());
  }
  if (COM_HOST.test(host) && nlPath) {
    return NextResponse.redirect(`https://womensmeetupsinamsterdam.nl${pathname.slice(3) || "/"}${search}`, 308);
  }
  return nlPath ? NextResponse.next(nlHeaders()) : NextResponse.next();
}

// Pages only: API routes, Next assets and files (sitemap.xml, robots.txt, images, llms.txt) pass straight through.
export const config = { matcher: ["/((?!api|go/|pay/|mail/|_next|review|photos|dashboard|.*\\..*).*)"] };
