import { NextRequest, NextResponse } from "next/server";
import { rpc } from "@/lib/supa";
import { sendNewsletterWelcome } from "@/lib/customerMail";

/** One-click newsletter opt-in from the invite mail (?s=<signup id>). Sends the welcome mail once, then shows the newsletter page. */
export async function GET(req: NextRequest) {
  const s = req.nextUrl.searchParams.get("s") || "";
  const r = /^[0-9a-f-]{36}$/i.test(s) ? await rpc<{ ok: boolean; id?: string; welcome?: boolean; lang?: string }>("newsletter_optin", { p_id: s }).catch(() => null) : null;
  if (r?.ok && r.welcome && r.id) await sendNewsletterWelcome(r.id).catch(() => false);
  const nl = r?.lang === "nl";
  const base = nl ? "https://womensmeetupsinamsterdam.nl/nieuwsbrief" : "https://womensmeetupsinamsterdam.com/newsletter";
  return NextResponse.redirect(`${base}?joined=${r?.ok ? 1 : 0}`, 303);
}
