import { NextResponse } from "next/server";
import { rpc, insert } from "@/lib/supa";
import { stripe } from "@/lib/stripe";
import { absUrl, ROUTES, PRICE_EUR } from "@/lib/site";
import { payKey } from "@/lib/payLink";

/** Resume payment for an existing (unpaid) sign-up, from the reminder mail. Fresh Stripe Checkout, same sign-up id. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = new URL(req.url);
  const homeOf = (l: "nl" | "en") => absUrl(l, ROUTES.home[l]);
  if (!/^[0-9a-f-]{36}$/i.test(id) || u.searchParams.get("k") !== payKey(id)) return NextResponse.redirect(`${homeOf("en")}#join`, 302);
  const s = await rpc<{ id: string; email: string; event_id: string; site_lang: string; discount: number; paid: boolean; waitlist: boolean } | null>("pay_info", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_id: id });
  const l = s?.site_lang === "nl" ? "nl" : "en";
  const home = homeOf(l);
  if (!s || s.waitlist) return NextResponse.redirect(`${home}#join`, 302);
  if (s.paid) return NextResponse.redirect(`${home}?paid=1#join`, 302);
  const ua = req.headers.get("user-agent") || "";
  if (u.searchParams.get("src") !== "form" && !/bot|crawl|spider|preview|scan/i.test(ua)) await insert("site_events", [{ type: "mail", label: "paynudge:pay", path: "/pay", lang: l, device: /mobi|iphone|android/i.test(ua) ? "mobile" : "desktop", ref: "mail", utm: "mail_paynudge" }]).catch(() => null);
  const d = s.discount || 0;
  const p: Record<string, unknown> = {
    mode: "payment", client_reference_id: s.id, customer_email: s.email, locale: l,
    payment_method_types: { 0: "ideal", 1: "card" },
    line_items: { 0: { quantity: 1, price_data: { currency: "eur", unit_amount: Math.round(Number(PRICE_EUR) * 100 * (100 - d) / 100),
      product_data: { name: l === "nl" ? `Plek aan een tafel van zes (${s.event_id})` : `Seat at a Table of Six (${s.event_id})`,
        description: (l === "nl" ? "Inclusief je eerste koffie, host en vragenkaartjes" : "Includes your first coffee, a host and question cards") + (d ? ` · -${d}%` : "") } } } },
    metadata: { signup_id: s.id, event_id: s.event_id },
    payment_intent_data: { metadata: { signup_id: s.id, event_id: s.event_id } },
    success_url: `${home}?paid=1#join`, cancel_url: `${home}?cancelled=1#join`,
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
  };
  try {
    const session = await stripe<{ url: string }>("checkout/sessions", p).catch(() => { const { payment_method_types: _x, ...rest } = p; void _x; return stripe<{ url: string }>("checkout/sessions", rest); });
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("[pay]", e);
    return NextResponse.redirect(`${home}#join`, 302);
  }
}
