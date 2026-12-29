import EVENTS from "@/lib/events.json";
import { NextResponse } from "next/server";
import { payKey } from "@/lib/payLink";
import { quizType, QUIZ_LENGTH } from "@/lib/quiz";
import { notifySignup } from "@/lib/notify";
import { sendDue } from "@/lib/customerMail";
import { rpc } from "@/lib/supa";
import { stripe } from "@/lib/stripe";
import { absUrl, ROUTES, PRICE_EUR } from "@/lib/site";

/**
 * Saves a sign-up in Supabase (table `signups`, see supabase/schema.sql).
 * Uses the PUBLISHABLE key: the database only lets it ADD rows with consent (RLS insert-only policy),
 * never read, change or delete. Without SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY it only logs.
 * Nothing is emailed from here: you decide yourself when and how to contact people.
 */
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 10).map((x) => x.slice(0, 80)) : []);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  // Honeypot: bots fill the hidden "website" field.
  if (str(body.website)) return NextResponse.json({ ok: true });

  const quizAnswers = Array.isArray(body.quiz) ? body.quiz.slice(0, QUIZ_LENGTH).map((a) => (typeof a === "number" ? a : null)) : [];
  const contactPref = body.contact_pref === "email" ? "email" : "whatsapp_email";
  // Friend discount: only if this e-mail belongs to the group (inviter or invited friend) and the date matches.
  let discount = 0, refGroup: string | null = null;
  const g = typeof body.ref_group === "string" && /^[0-9a-f-]{36}$/i.test(body.ref_group) ? body.ref_group : null;
  if (g && body.waitlist !== true) {
    const v = await rpc<{ ok: boolean; pct?: number; event_id?: string }>("referral_validate", { p_group: g, p_email: str(body.email, 160) });
    if (v?.ok) { discount = v.pct ?? 0; refGroup = g; } // any date: friends may also pick another table or date
  }
  // Personal promo code (e.g. waitlist gift): only for its own e-mail, allowed dates, before the deadline, once (unless unpaid).
  const promo = typeof body.promo === "string" && /^[A-Z0-9-]{4,30}$/i.test(body.promo) ? body.promo.toUpperCase() : null;
  if (promo && body.waitlist !== true && !discount) {
    const v = await rpc<{ ok: boolean; pct?: number; reason?: string }>("promo_validate", { p_code: promo, p_email: str(body.email, 160), p_event: str(body.event_id, 40) });
    if (!v?.ok) {
      // Zelfde meid die haar eigen code nog eens gebruikt: ze staat er al, gewoon "gelukt" tonen.
      if (v?.reason === "used" && await rpc<boolean>("promo_mine2", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_code: promo, p_email: str(body.email, 160), p_event: str(body.event_id, 40) }).catch(() => false))
        return NextResponse.json({ ok: true, already: true });
      return NextResponse.json({ error: "promo", reason: v?.reason || "unknown" }, { status: 409 });
    }
    discount = v.pct ?? 0;
  }
  if ((EVENTS as { id: string; waitlistClosed?: boolean }[]).some((e) => e.id === body.event_id && e.waitlistClosed)) return NextResponse.json({ error: "closed" }, { status: 410 });
  const payNow = !!process.env.STRIPE_SECRET_KEY && body.waitlist !== true && discount < 100; // 100% = invited guest, no payment
  const row = {
    id: crypto.randomUUID(),
    needs_payment: payNow,
    paid: discount >= 100 && !!promo && body.waitlist !== true ? true : undefined, // invited guest counts as a full sign-up
    name: str(body.name, 80),
    email: str(body.email, 160).toLowerCase(),
    age: (() => { const n = parseInt(String(body.age ?? ""), 10); return n >= 18 && n <= 99 ? String(n) : ""; })(),
    language: str(body.language, 40),
    speaks: body.speaks === "nl" || body.speaks === "en" || body.speaks === "other" ? body.speaks : null,
    neighbourhood: "",
    personality: quizType(quizAnswers) ?? "",
    quiz: quizAnswers,
    phone: contactPref === "whatsapp_email" ? str(body.phone, 24).replace(/[^+0-9 ()-]/g, "") : "",
    contact_pref: contactPref,
    whatsapp_consent: contactPref === "whatsapp_email" && body.whatsapp_consent === true,
    field: str(body.field, 140),
    hoping: list(body.hoping),
    days: [],
    hobbies: str(body.hobbies, 1500),
    instagram: str(body.instagram, 60),
    site_lang: body.speaks === "nl" || body.speaks === "en" ? body.speaks : body.site_lang === "nl" ? "nl" : "en", // = mail language
    event_id: str(body.event_id, 20),
    waitlist: body.waitlist === true,
    found_via: str(body.found_via, 160),
    table_wish: (discount >= 100 && promo ? `[Genodigde ${promo}] ` : "") + str(body.table_wish, 500),
    form_ease: str(body.form_ease, 40),
    consent: body.consent === true,
    newsletter: body.newsletter === true,
    discount_pct: discount || null,
    promo_code: promo && discount && !refGroup && body.waitlist !== true ? promo : null,
    referral_group: refGroup,
  };

  if (!row.age || !row.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email) || !row.consent || !row.personality
    || (row.contact_pref === "whatsapp_email" && (row.phone.replace(/\D/g, "").length < 8 || !row.whatsapp_consent))) {
    return NextResponse.json({ error: "missing fields" }, { status: 422 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.log("[signup] Supabase not configured yet, received:", { ...row, email: "***" });
    return NextResponse.json({ ok: true, stored: false });
  }

  // Same e-mail already on the waitlist for this date (double tap, or signing up again): don't save or mail twice.
  if (row.waitlist) {
    const dup = await fetch(`${url}/rest/v1/rpc/is_duplicate_waitlist2`, { method: "POST", headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json" }, body: JSON.stringify({ p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_email: row.email, p_event: row.event_id }) }).then((r) => r.json()).catch(() => false);
    if (dup === true) return NextResponse.json({ ok: true, stored: true, duplicate: true });
  }

  const res = await fetch(`${url}/rest/v1/signups`, {
    method: "POST",
    // New-style keys (sb_...) go in the apikey header only; legacy JWT keys also as Bearer.
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json", Prefer: "return=minimal" },
    // The insert policy only accepts paid = false; an invited guest (100% code) is marked paid right after, server-side.
    body: JSON.stringify({ ...row, paid: undefined }),
  });
  if (!res.ok) {
    console.error("[signup] Supabase error", res.status, await res.text());
    return NextResponse.json({ error: "could not save" }, { status: 502 });
  }
  if (promo && discount) await rpc("promo_use", { p_code: promo, p_signup: row.id }).catch((e) => console.error("[promo_use]", e));
  if (row.paid) await rpc("guest_mark_paid", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_id: row.id }).catch((e) => console.error("[guest paid]", e));
  await rpc("lead_done2", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_email: row.email }).catch(() => null);
  if (!payNow) {
    await notifySignup(row.waitlist ? "waitlist" : row.paid ? "paid" : "free", row.event_id, row);
    if (row.waitlist) await sendDue("waitlist", row.event_id).catch((e) => console.error("[waitlist mail]", e));
    else if (row.paid) await sendDue("confirm", row.event_id).catch((e) => console.error("[guest confirm]", e));
    return NextResponse.json({ ok: true, stored: true });
  }

  // Seat (not waitlist): send her to Stripe Checkout (iDEAL/Wero, cards, Apple Pay). The webhook marks the sign-up as paid.
  const l = body.site_lang === "nl" ? "nl" : "en"; // pages and payment stay in the site version she used
  const home = absUrl(l, ROUTES.home[l]);
  try {
    const params: Record<string, unknown> = {
      mode: "payment",
      client_reference_id: row.id,
      customer_email: row.email,
      locale: l,
      // iDEAL | Wero first (cheapest for us and most familiar for Dutch girls); cards and Apple/Google Pay stay available for internationals.
      payment_method_types: { 0: "ideal", 1: "card" },
      line_items: { 0: { quantity: 1, price_data: { currency: "eur", unit_amount: Math.round(Number(PRICE_EUR) * 100 * (100 - discount) / 100),
        product_data: { name: l === "nl" ? `Plek aan een tafel van zes (${row.event_id})` : `Seat at a Table of Six (${row.event_id})`,
          description: (l === "nl" ? "Inclusief je eerste koffie, host en vragenkaartjes" : "Includes your first coffee, a host and question cards") + (discount ? (promo && !refGroup ? (l === "nl" ? ` · ${discount}% korting (${promo})` : ` · ${discount}% discount (${promo})`) : (l === "nl" ? ` · ${discount}% vriendinnenkorting` : ` · ${discount}% friends discount`)) : "") } } } },
      metadata: { signup_id: row.id, event_id: row.event_id },
      payment_intent_data: { metadata: { signup_id: row.id, event_id: row.event_id } },
      success_url: `${home}?paid=1${refGroup ? `&g=${refGroup}` : ""}#join`,
      cancel_url: `${home}?cancelled=1#join`,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    };
    // If Stripe ever refuses the fixed list (e.g. iDEAL switched off), fall back to the dashboard's own payment methods, so booking never breaks.
    const session = await stripe<{ url: string }>("checkout/sessions", params).catch((e) => {
      console.error("[signup] Stripe with iDEAL-first failed, retrying without", e);
      const { payment_method_types: _drop, ...rest } = params; void _drop;
      return stripe<{ url: string }>("checkout/sessions", rest);
    });
    return NextResponse.json({ ok: true, stored: true, checkout_url: session.url, pay_url: `/pay/${row.id}?k=${payKey(row.id)}&src=form` });
  } catch (e) {
    console.error("[signup] Stripe error", e);
    return NextResponse.json({ error: "payment unavailable" }, { status: 502 });
  }
}
