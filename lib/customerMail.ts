/**
 * Mails to participants. Boanna approved these as part of the website (25 Nov 2026):
 * confirmation after payment, waitlist confirmation, a reminder 1 week before, café details 2 days before, the morning itself, review the day after.
 * Every mail is sent once per person (tracked in signups.mail_*_at) and replies go to hello@.
 */
import events from "./events.json";
import { rpc } from "./supa";
import { mailConfirm, mailDetails, mailMorning, mailReminder, mailReview, mailWaitlist, mailWaitlistGift, mailPayNudge, mailQuizNudge, type MailData } from "./emails";
import { payUrl } from "./payLink";
import type { Lang } from "./site";

const FROM = "Boanna · Women's Meetups <hello@womensmeetupsinamsterdam.com>";
const INBOX = "hello@womensmeetupsinamsterdam.com";
// Helpt tegen spam: Gmail/Outlook vertrouwen mails met een afmeldkop meer.
const UNSUB = { "List-Unsubscribe": `<mailto:${INBOX}?subject=unsubscribe>` };
type Kind = "confirm" | "waitlist" | "reminder" | "details" | "morning" | "review";
type Who = { id: string; name: string; email: string; site_lang?: string; contact_pref?: string; event_id: string; quiz?: (number | null)[] | null };
type Ev = { id: string; date: string; end?: string; cafe?: string; address?: string; maps?: string; tableLang?: string };

const evById = (id: string) => (events as Ev[]).find((e) => e.id === id);
const token = () => process.env.PAYMENT_WEBHOOK_TOKEN ?? "";

async function resend(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: INBOX, headers: UNSUB, subject, html }),
  }).catch(() => null);
  if (!r || !r.ok) { console.error("[customerMail]", to, r?.status, r ? await r.text() : "network"); return false; }
  return true;
}

function build(kind: Kind, w: Who) {
  const ev = evById(w.event_id);
  if (!ev) return null;
  const lang: Lang = w.site_lang === "nl" ? "nl" : "en";
  const d: MailData = {
    name: w.name, date: ev.date, end: ev.end, cafe: ev.cafe, address: ev.address, mapsUrl: ev.maps, tableLang: ev.tableLang,
    token: w.id, whatsapp: w.contact_pref === "whatsapp_email", quiz: w.quiz, eventId: w.event_id,
  };
  if ((kind === "details" || kind === "morning") && !ev.cafe) return null; // no café known yet: never send half a mail
  return kind === "confirm" ? mailConfirm(lang, d) : kind === "waitlist" ? mailWaitlist(lang, d) : kind === "reminder" ? mailReminder(lang, d)
    : kind === "details" ? mailDetails(lang, d) : kind === "morning" ? mailMorning(lang, d) : mailReview(lang, d);
}

/** Send one kind of mail to everyone who is due for it (optionally for one date). Returns how many went out. */
export async function sendDue(kind: Kind, eventId?: string) {
  const list = (await rpc<Who[]>("mail_due", { p_token: token(), p_kind: kind, p_event: eventId ?? null })) ?? [];
  let sent = 0;
  for (const w of list) {
    const m = build(kind, w);
    if (!m) continue;
    if (await resend(w.email, m.subject, m.html)) {
      await rpc("mail_mark", { p_token: token(), p_id: w.id, p_kind: kind });
      sent++;
    }
  }
  return sent;
}

const todayAms = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(new Date());
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/** Daily run: catch up confirmations, then the timed mails per date. Safe to call more than once a day. */
export async function runMailSchedule() {
  const out: Record<string, number> = {};
  out.confirm = await sendDue("confirm");
  out.waitlist = await sendDue("waitlist");
  const today = todayAms();
  const missingCafe: string[] = [];
  for (const ev of events as Ev[]) {
    const until = daysBetween(today, ev.id);
    if (until === 7 || until === 6) out[`reminder_${ev.id}`] = await sendDue("reminder", ev.id); // one week before (catch up a day late)
    if (until === 2 || until === 1) { // 2 days before (catch up the day after if the café came in late)
      if (!ev.cafe) missingCafe.push(ev.id); else out[`details_${ev.id}`] = await sendDue("details", ev.id);
    }
    if (until === 0 && ev.cafe) out[`morning_${ev.id}`] = await sendDue("morning", ev.id);
    if (until === -1) out[`review_${ev.id}`] = await sendDue("review", ev.id);
  }
  if (missingCafe.length && process.env.RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: `Women's Meetups site <${INBOX}>`, to: [INBOX], subject: "Café nog invullen!",
        text: `Hoi Boanna!\n\nVoor ${missingCafe.join(", ")} staat nog geen café ingevuld, dus de deelnemers hebben nog geen mail met de locatie gekregen.\nStuur het café en adres door, dan gaat de mail meteen de deur uit.` }),
    }).catch(() => null);
  }
  return out;
}

/** One-off gift mails (personal promo codes), only rows Boanna approved (send = true); each sent once, copy to hello@. */
export async function sendPromoGifts() {
  const list = (await rpc<{ code: string; email: string; name: string; lang: string }[]>("promo_outbox", { p_token: token() })) ?? [];
  const key = process.env.RESEND_API_KEY;
  let sent = 0;
  for (const g of list) {
    const lang: Lang = g.lang === "nl" ? "nl" : "en";
    const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
    const subject = lang === "nl" ? "Een klein cadeautje voor jou 💕" : "A little gift for you 💕";
    const r = key ? await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [g.email], reply_to: INBOX, headers: UNSUB, subject, html: mailWaitlistGift(lang, { name: g.name, code: g.code, base }) }),
    }).catch(() => null) : null;
    if (r?.ok) { await rpc("promo_mailed", { p_token: token(), p_code: g.code }).catch(() => null); sent++; await new Promise((ok) => setTimeout(ok, 600)); } else console.error("[gift]", g.code, r?.status);
  }
  return sent;
}

/** Monday digest for Boanna (to hello@ only): who to follow up. Sent once per week by the daily cron. */
type P = { name: string; email: string; phone?: string | null; event?: string; code?: string; clicks?: number; seen?: number; copied?: number; paid?: boolean; waitlist?: boolean; guest?: string | null };
export async function sendWeeklyDigest(force = false) {
  const d = await rpc<{ promo: P[]; unpaid: P[]; waitlist: P[]; new: P[] } | null>("weekly_digest", { p_token: token(), p_force: force });
  if (!d) return 0;
  const esc = (x: unknown) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const wa = (p?: string | null) => (p ? `<a href="https://wa.me/${p.replace(/\D/g, "")}">${esc(p)}</a>` : "<span style='color:#999'>geen nummer</span>");
  const who = (p: P) => `<b>${esc(p.name)}</b> · <a href="mailto:${esc(p.email)}">${esc(p.email)}</a> · ${wa(p.phone)}`;
  const sec = (title: string, tip: string, rows: string[]) => `<h3 style="margin:22px 0 4px;color:#5A0F14">${title} (${rows.length})</h3><p style="margin:0 0 8px;color:#777;font-size:13px">${tip}</p>${rows.length ? `<ul style="padding-left:18px;margin:0">${rows.map((r) => `<li style="margin:0 0 6px">${r}</li>`).join("")}</ul>` : "<p style='color:#999;margin:0'>Niemand 🎉</p>"}`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#3A1A1C;max-width:640px">
<h2 style="color:#5A0F14;margin:0 0 4px">Weekoverzicht Women's Meetups ☕</h2><p style="margin:0;color:#777">Wie je deze week niet wilt verliezen.</p>
${sec("Kortingscode nog niet gebruikt", "Kregen een kortingscode maar boekten nog niet. Klikte ze wel? Dan is een appje of mailtje extra waard.", d.promo.map((p) => `${who(p)}<br><small>Code ${esc(p.code)} · ${p.clicks ? `${p.clicks}x geklikt in mail` : "nog niet geklikt"}${p.seen ? ` · ${p.seen}x boekpagina bekeken` : ""}${p.copied ? " · code gekopieerd" : ""}</small>`))}
${sec("Aangemeld maar niet betaald", "Begonnen met boeken maar rondden de betaling niet af.", d.unpaid.map((p) => `${who(p)} · ${esc(p.event)}`))}
${sec("Op de wachtlijst", "Hoop op een plek. Even laten weten dat je ze ziet doet veel.", d.waitlist.map((p) => `${who(p)} · ${esc(p.event)}`))}
${sec("Nieuw deze week", "Alle nieuwe aanmeldingen van de afgelopen 7 dagen.", d.new.map((p) => `${who(p)} · ${esc(p.event)} · ${p.guest ? `<b style="color:#B03A57">💌 GAST, gratis via uitnodiging (${esc(p.guest)}), heeft niet betaald</b>` : p.waitlist ? "wachtlijst" : p.paid ? "betaald ✓" : "nog niet betaald"}`))}
<p style="margin-top:24px;color:#999;font-size:12px">Automatisch elke maandagochtend. Telefoonnummers openen WhatsApp.</p></div>`;
  const ld = await rpc<{ started: number; finished: number; nudged: number; came_back: number; open: { name: string; email: string; page: number; event: string; nudged: boolean }[] } | null>("lead_digest", { p_token: token() }).catch(() => null);
  const PAGES = ["Jouw meetup", "Over jou", "Quiz", "Contact", "Afronden"];
  const leadHtml = ld ? `<h3 style="margin:22px 0 4px;color:#5A0F14">Aanmeldformulier deze week</h3><p style="margin:0 0 8px">${ld.started} begonnen · ${ld.finished} afgemaakt · ${ld.nudged} herinnering gekregen · <b>${ld.came_back} kwamen daarna toch terug</b></p>`
    + sec("Begonnen maar niet afgemaakt", "Lieten hun e-mail achter maar stopten halverwege. Ze krijgen automatisch 1 herinnering.", ld.open.map((l) => `${who({ name: l.name || "(geen naam)", email: l.email })} · gestopt bij ${PAGES[Math.min(l.page, 4)] ?? "?"}${l.event ? ` · ${esc(l.event)}` : ""}${l.nudged ? " · herinnering gestuurd" : ""}`)) : "";
  const html2 = html.replace("<p style=\"margin-top:24px", leadHtml + "<p style=\"margin-top:24px");
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [INBOX], subject: "Weekoverzicht: wie je niet wilt verliezen ☕", html: html2 }),
  }).catch(() => null);
  return r?.ok ? 1 : 0;
}

/** Automatic, once per sign-up: reached payment but didn't pay (2h to 14 days ago, date still ahead). */
export async function sendPayNudges() {
  const list = (await rpc<{ id: string; name: string; email: string; site_lang: string; event_id: string }[]>("pay_nudge_due", { p_token: token() })) ?? [];
  const hot = list.length ? await heat() : {};
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  let sent = 0;
  for (const s of list) {
    const lang: Lang = s.site_lang === "nl" ? "nl" : "en";
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [s.email], reply_to: INBOX, headers: UNSUB, subject: lang === "nl" ? "Neem plaats aan tafel! ☕" : "Take your seat at the table! ☕",
        html: mailPayNudge(lang, { name: s.name, event_id: s.event_id, link: payUrl(s.id, lang), hot: hot[s.event_id] ?? 0 }) }),
    }).catch(() => null);
    if (r?.ok) { await rpc("pay_nudged", { p_token: token(), p_id: s.id }).catch(() => null); sent++; await new Promise((ok) => setTimeout(ok, 600)); }
  }
  return sent;
}

/** Automatic, once: left her e-mail in the form but didn't finish (1 hour after her last step, daytime only). */
export async function sendLeadNudges() {
  const list = (await rpc<{ id: string; email: string; name: string; lang: string; event_id?: string }[]>("lead_nudge_due", { p_token: token() })) ?? [];
  const hot = list.length ? await heat() : {};
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  let sent = 0;
  for (const l of list) {
    const lang: Lang = l.lang === "nl" ? "nl" : "en";
    const link = `${lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com"}/go/book?m=quiznudge`;
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [l.email], reply_to: INBOX, headers: UNSUB, subject: lang === "nl" ? "Je bent begonnen aan je match, geweldig! ☕" : "You started your match, amazing! ☕", html: mailQuizNudge(lang, { name: l.name, link, hot: l.event_id ? hot[l.event_id] ?? 0 : 0 }) }),
    }).catch(() => null);
    if (r?.ok) { await rpc("lead_nudged", { p_token: token(), p_id: l.id }).catch(() => null); sent++; await new Promise((ok) => setTimeout(ok, 600)); }
  }
  return sent;
}

/** 0 rustig, 1 loopt hard (6+), 2 bijna vol (18+ of 24). Same honest rule as the website. */
async function heat(): Promise<Record<string, number>> {
  const d = await rpc<{ seats: Record<string, number> }>("public_seats", {}).catch(() => null);
  const out: Record<string, number> = {};
  for (const e of events as { id: string; tables?: unknown[] }[]) { const cap = (e.tables?.length ?? 4) * 6, n = d?.seats?.[e.id] ?? 0; out[e.id] = n >= cap - 6 ? 2 : n >= 6 ? 1 : 0; }
  return out;
}

// Spamtest: stuurt één echte deelnemersmail, alleen naar een mail-tester.com-adres.
export async function sendSpamTest(to: string) {
  if (!/^[\w.-]+@srv\d+\.mail-tester\.com$/i.test(to)) return false;
  const base = "https://womensmeetupsinamsterdam.nl";
  return resend(to, "Een klein cadeautje voor jou 💕", mailWaitlistGift("nl", { name: "Sanne", code: "VOORBEELD", base }));
}
