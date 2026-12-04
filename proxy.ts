import { NextResponse, type NextRequest } from "next/server";

/**
 * womensmeetupsinamsterdam.nl shows the Dutch pages without the /nl prefix (/ -> /nl, /founder -> /nl/founder).
 * womensmeetupsinamsterdam.com shows the English pages; old /nl links there move to the .nl domain.
 * Other hosts (vercel.app, previews) keep the plain /, /nl routing.
 */
const NL_HOST = /(^|\.)womensmeetupsinamsterdam\.nl$/;
const COM_HOST = /(^|\.)womensmeetupsinamsterdam\.com$/;

export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const { pathname, search } = req.nextUrl;
  const nlPath = pathname === "/nl" || pathname.startsWith("/nl/");

  // Short links for bios, posts and stories, so every visit is counted under the right source: /ig, /ig-story, /ig-dm, /li, /li-post, /fb, /fb-post, /fbg, /wa.
  const SHORT: Record<string, string> = { "/ig": "utm_source=instagram&utm_campaign=bio", "/li": "utm_source=linkedin&utm_campaign=page", "/wa": "utm_source=whatsapp&utm_campaign=share", "/fb": "utm_source=facebook&utm_campaign=page", "/fbg": "utm_source=facebook&utm_campaign=group", "/ig-story": "utm_source=instagram&utm_campaign=story", "/ig-dm": "utm_source=instagram&utm_campaign=dm", "/li-post": "utm_source=linkedin&utm_campaign=post", "/fb-post": "utm_source=facebook&utm_campaign=post", "/boanna": "utm_source=boanna_paage&utm_campaign=bio", "/boanna-ig": "utm_source=boanna_instagram&utm_campaign=bio" };
  if (SHORT[pathname.replace(/\/$/, "")]) {
    const url = req.nextUrl.clone();
    url.pathname = "/"; url.search = `?${SHORT[pathname.replace(/\/$/, "")]}`;
    return NextResponse.redirect(url, 307);
  }

  // Boanna's own link page (paa.ge), counted per source: /me/fb, /me/ig, /me/li, /me/tt, /me/yt ...
  const me = pathname.match(/^\/(?:nl\/)?me(?:\/([a-z0-9-]{1,20}))?\/?$/i);
  if (me) { const url = req.nextUrl.clone(); url.pathname = "/go/paage"; url.search = `?m=${(me[1] || "direct").toLowerCase()}`; return NextResponse.rewrite(url); }
  // Community (Facebook-groep): womensmeetupsinamsterdam.nl/community
  if (/^\/(nl\/)?community\/?$/.test(pathname)) return NextResponse.redirect("https://www.facebook.com/groups/womensmeetupsamsterdam", 307);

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
export const config = { matcher: ["/((?!api|go/|pay/|_next|review|photos|dashboard|.*\\..*).*)"] };
