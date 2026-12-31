/**
 * Mails to participants. Boanna approved these as part of the website (25 Nov 2026):
 * confirmation after payment, waitlist confirmation, a reminder 1 week before, café details 2 days before, the morning itself, review the day after.
 * Since 15 Dec 2026 also automatic follow-ups (Boanna: "Stuur gewoon automatisch herinneringen"): up to 3 pay reminders, 2 reminders for unfinished forms, 1 reminder for an unused personal code.
 * Every mail is sent once per person (tracked in signups.mail_*_at) and replies go to hello@.
 */
import events from "./events.json";
import { rpc } from "./supa";
import { mailConfirm, mailDetails, mailMorning, mailReminder, mailReview, mailWaitlist, mailWaitlistGift, mailPayNudge, mailQuizNudge, mailCodeReminder, mailPersonal, mailNewsletterWelcome, mailNewsletter, mailNewsInvite, type NewsletterIssue, type MailData } from "./emails";
import { payUrl } from "./payLink";
import { nextTable } from "./nextTable";
import type { Lang } from "./site";

const FROM = "Boanna · Women's Meetups <hello@womensmeetupsinamsterdam.com>";
const INBOX = "hello@womensmeetupsinamsterdam.com";
// Helpt tegen spam: Gmail/Outlook vertrouwen mails met een afmeldkop meer.
const UNSUB = { "List-Unsubscribe": `<mailto:${INBOX}?subject=unsubscribe>` };
type Kind = "confirm" | "waitlist" | "reminder" | "details" | "morning" | "review";
type Who = { id: string; name: string; email: string; site_lang?: string; contact_pref?: string; event_id: string; quiz?: (number | null)[] | null; table_id?: string | null };
type Tbl = { lang?: string; time?: string; cafe?: string; address?: string; maps?: string };
type Ev = { id: string; ownGuests?: boolean; date: string; end?: string; cafe?: string; address?: string; maps?: string; tableLang?: string; window?: [string, string]; tables?: Tbl[] };

const evById = (id: string) => (events as Ev[]).find((e) => e.id === id);
const token = () => process.env.PAYMENT_WEBHOOK_TOKEN ?? "";

/** Plain-text version next to the HTML: mail without a text part scores worse with Hotmail/Outlook spam filters. */
function htmlToText(html: string) {
  return html
    .replace(/<(style|head|script)[\s\S]*?<\/\1>/gi, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, t: string) => { const label = t.replace(/<[^>]+>/g, "").trim(); return href.startsWith("http") && label && !label.includes(href) ? `${label} (${href})` : label || href; })
    .replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr|h[1-6]|li|table)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/&middot;/g, "·")
    .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
function resendPost(init: RequestInit) {
  try {
    const b = JSON.parse(String(init.body));
    if (b.html && !b.text) init = { ...init, body: JSON.stringify({ ...b, text: htmlToText(b.html) }) };
  } catch { /* send as is */ }
  return fetch("https://api.resend.com/emails", init);
}

/** Every participant mail from hello@ is logged, so Boanna sees it in her dashboard. */
async function logMail(email: string, name: string, kind: string, subject: string, ref = "", resendId = "") {
  // log_mail2 also keeps Resend's id, so the dashboard can show whether the mail arrived (delivered / bounced).
  await rpc("log_mail2", { p_token: token(), p_email: email, p_name: name, p_kind: kind, p_subject: subject, p_ref: ref, p_resend_id: resendId }).catch(() => null);
}

async function resend(to: string, subject: string, html: string, log?: { name: string; kind: string; ref?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return false;
  const r = await resendPost({
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: INBOX, headers: UNSUB, subject, html }),
  }).catch(() => null);
  if (!r || !r.ok) { console.error("[customerMail]", to, r?.status, r ? await r.text() : "network"); return false; }
  const sent = (await r.json().catch(() => null)) as { id?: string } | null;
  if (log) await logMail(to, log.name, log.kind, subject, log.ref, sent?.id ?? "");
  return true;
}

function build(kind: Kind, w: Who) {
  const ev = evById(w.event_id);
  if (!ev) return null;
  const lang: Lang = w.site_lang === "nl" ? "nl" : "en";
  const d: MailData = {
    name: w.name, date: ev.date, end: ev.end, cafe: ev.cafe, address: ev.address, mapsUrl: ev.maps, tableLang: ev.tableLang,
    token: w.id, whatsapp: w.contact_pref === "whatsapp_email", quiz: w.quiz, eventId: w.event_id, window: ev.window,
  };
  // Several tables on one date (window): every guest gets her own table's time and café (signups.table_id = 1, 2, ... = ev.tables[n-1]).
  const tb = ev.window ? ev.tables?.[Number(w.table_id) - 1] : undefined;
  if (tb?.time) {
    const start = new Date(`${ev.id}T${tb.time}:00${ev.date.slice(19)}`);
    d.date = start.toISOString(); d.end = new Date(start.getTime() + 2 * 3600e3).toISOString(); d.window = undefined;
    if (tb.cafe) { d.cafe = tb.cafe; d.address = tb.address; d.mapsUrl = tb.maps; }
  }
  if (kind === "details" || kind === "morning") {
    if (ev.window && !tb?.time) return null; // table and time not set yet: never send a wrong time
    if (!d.cafe) return null; // no café known yet: never send half a mail
  }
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
    if (await resend(w.email, m.subject, m.html, { name: w.name, kind, ref: w.event_id })) {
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
    if (ev.ownGuests) continue; // a table Boanna filled herself (the launch): she informs these guests herself via WhatsApp
    const until = daysBetween(today, ev.id);
    const placed = !!ev.cafe || (!!ev.window && !!ev.tables?.some((t) => t.cafe && t.time)); // café known (one café, or per table)
    if (until === 7 || until === 6) out[`reminder_${ev.id}`] = await sendDue("reminder", ev.id); // one week before (catch up a day late)
    if (until === 2 || until === 1) { // 2 days before (catch up the day after if the café came in late)
      if (!placed) missingCafe.push(ev.id); else out[`details_${ev.id}`] = await sendDue("details", ev.id);
    }
    if (until === 0 && placed) out[`morning_${ev.id}`] = await sendDue("morning", ev.id);
    if (until === -1) out[`review_${ev.id}`] = await sendDue("review", ev.id);
  }
  if (missingCafe.length && process.env.RESEND_API_KEY) {
    await resendPost({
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
    const r = key ? await resendPost({
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [g.email], reply_to: INBOX, headers: UNSUB, subject, html: mailWaitlistGift(lang, { name: g.name, code: g.code, base }) }),
    }).catch(() => null) : null;
    if (r?.ok) { await logMail(g.email, g.name, "gift", subject, g.code); await rpc("promo_mailed", { p_token: token(), p_code: g.code }).catch(() => null); sent++; await new Promise((ok) => setTimeout(ok, 600)); } else console.error("[gift]", g.code, r?.status);
  }
  return sent;
}

/** One-off invite (Boanna said yes on 29 dec 2026, switch: private.settings news_invite_go = 'yes'): table guests who booked before the newsletter tick box existed. Each address once. */
export async function sendNewsInvites() {
  // Test for Boanna: private.settings news_invite_test = <address>; sends NL + EN once, then clears itself.
  const test = await rpc<string | null>("news_invite_test_take", { p_token: token() }).catch(() => null);
  if (test) for (const lang of ["nl", "en"] as Lang[]) {
    const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
    await resend(test, `[TEST] ${lang === "nl" ? "Wil je de Sunday Sips ook? ☕" : "Would you like the Sunday Sips too? ☕"}`, mailNewsInvite(lang, { name: "Boanna", url: `${base}/${lang === "nl" ? "nieuwsbrief" : "newsletter"}?joined=1` })).catch(() => false);
  }
  const list = (await rpc<{ id: string; email: string; name: string; lang: string }[]>("news_invite_outbox", { p_token: token() })) ?? [];
  const key = process.env.RESEND_API_KEY;
  let sent = 0;
  for (const g of list) {
    const lang: Lang = g.lang === "nl" ? "nl" : "en";
    const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
    const subject = lang === "nl" ? "Wil je de Sunday Sips ook? ☕" : "Would you like the Sunday Sips too? ☕";
    const r = key ? await resendPost({
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [g.email], reply_to: INBOX, headers: UNSUB, subject, html: mailNewsInvite(lang, { name: g.name, url: `${base}/api/news-optin?s=${g.id}` }) }),
    }).catch(() => null) : null;
    if (r?.ok) { await rpc("news_invite_mark", { p_token: token(), p_email: g.email }).catch(() => null); await logMail(g.email, g.name, "newsinvite", subject); sent++; await new Promise((ok) => setTimeout(ok, 600)); } else console.error("[newsinvite]", r?.status);
  }
  return sent;
}

/** Monday digest for Boanna (to hello@ only): who to follow up. Sent once per week by the daily cron. */
type P = { name: string; email: string; phone?: string | null; event?: string; code?: string; clicks?: number; seen?: number; copied?: number; paid?: boolean; waitlist?: boolean; guest?: string | null; nudges?: number; last?: string | null; next?: string | null; mailed?: string | null; reminded?: string | null; until?: string; page?: number };
export async function sendWeeklyDigest(force = false) {
  const d = await rpc<{ promo: P[]; unpaid: P[]; leads: P[]; waitlist: P[]; new: P[] } | null>("weekly_digest", { p_token: token(), p_force: force });
  if (!d) return 0;
  d.leads ??= [];
  const esc = (x: unknown) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const wa = (p?: string | null) => (p ? `<a href="https://wa.me/${p.replace(/\D/g, "")}">${esc(p)}</a>` : "<span style='color:#999'>geen nummer</span>");
  const who = (p: P) => `<b>${esc(p.name)}</b> · <a href="mailto:${esc(p.email)}">${esc(p.email)}</a>${p.phone !== undefined ? ` · ${wa(p.phone)}` : ""}`;
  const dag = (x?: string | null) => (x ? new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/Amsterdam" }).format(new Date(x)) : "");
  const ev = (x?: string) => (x ? dag(x + "T12:00:00+01:00") : "");
  const next = (x?: string | null) => (x ? (new Date(x).getTime() <= Date.now() + 3600e3 ? "volgende automatische herinnering: <b>vandaag</b>" : `volgende automatische herinnering: <b>${dag(x)}</b>`) : "<b>alle automatische herinneringen gehad</b>");
  const sec = (title: string, tip: string, rows: string[]) => `<h3 style="margin:22px 0 4px;color:#5A0F14">${title} (${rows.length})</h3><p style="margin:0 0 8px;color:#777;font-size:13px">${tip}</p>${rows.length ? `<ul style="padding-left:18px;margin:0">${rows.map((r) => `<li style="margin:0 0 8px">${r}</li>`).join("")}</ul>` : "<p style='color:#999;margin:0'>Niemand 🎉</p>"}`;
  // Kansen: alle automatische mails gehad, maar wel interesse getoond. Hier helpt een persoonlijk appje of mailtje.
  const kansen: string[] = [
    ...d.promo.filter((p) => p.reminded && ((p.clicks ?? 0) + (p.seen ?? 0) > 0)).map((p) => `${who(p)}<br><small>Klikte/keek naar haar code ${esc(p.code)} maar boekte nog niet, herinnering al gehad. Code geldig t/m ${dag(p.until)}. <b>Tip: persoonlijk appje.</b></small>`),
    ...d.unpaid.filter((p) => !p.next && !p.code).map((p) => `${who(p)} · ${ev(p.event)}<br><small>Was al bij de betaling, kreeg ${p.nudges}x een herinnering. <b>Tip: persoonlijk appje of vragen of er iets misging.</b></small>`),
    ...d.leads.filter((p) => !p.next && (p.page ?? 0) >= 2).map((p) => `${who(p)}<br><small>Kwam tot stap ${(p.page ?? 0) + 1} van 5, kreeg ${p.nudges}x een herinnering. <b>Tip: persoonlijk mailtje.</b></small>`),
  ];
  // Wat er de komende 7 dagen vanzelf gebeurt, zodat Boanna niets dubbel doet.
  const soon = (x?: string | null) => !!x && new Date(x).getTime() <= Date.now() + 7 * 864e5;
  const timed: [number, string][] = [];
  for (const p of d.leads.filter((p) => soon(p.next))) timed.push([Date.parse(p.next!), `${dag(p.next)}: herinnering "maak je match af" naar <b>${esc(p.name)}</b>`]);
  for (const p of d.unpaid.filter((p) => !p.code && soon(p.next))) timed.push([Date.parse(p.next!), `${dag(p.next)}: betaalherinnering naar <b>${esc(p.name)}</b> (${ev(p.event)})`]);
  for (const p of d.promo.filter((p) => !p.reminded && soon(p.next))) timed.push([Date.parse(p.next!), `${dag(p.next)}: "laatste stap"-mail over code ${esc(p.code)} naar <b>${esc(p.name)}</b>`]);
  const today = todayAms();
  for (const e of events as Ev[]) {
    if (e.ownGuests) continue;
    const ts = (n: number) => Date.parse(`${e.id}T12:00:00Z`) - n * 864e5, at = (n: number) => dag(new Date(ts(n)).toISOString());
    const u = daysBetween(today, e.id);
    if (u >= 7 && u <= 13) timed.push([ts(7), `${at(7)}: "nog een week"-mail aan iedereen van ${ev(e.id)}`]);
    if (u >= 2 && u <= 8) timed.push([ts(2), `${at(2)}: mail met het café en adres voor ${ev(e.id)}${e.cafe ? "" : " <b style='color:#B03A57'>(café nog invullen!)</b>"}`]);
    if (u >= 0 && u <= 6) timed.push([ts(0), `${at(0)}: goedemorgen-mail voor ${ev(e.id)}`]);
    if (u >= -1 && u <= 5) timed.push([ts(-1), `${at(-1)}: reviewmail na ${ev(e.id)}`]);
  }
  const auto: string[] = timed.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  auto.push("Elke donderdag 09:00: Sunday Sips (proefmail op woensdag in je inbox)");
  auto.push("Elke nieuwe aanmelding, review of wachtlijst-aanmelding: meteen een mailtje naar jou");
  auto.push("Community-berichten (WhatsApp + Facebook) klaargezet op zondagavond, de nieuwsbriefdag en vrijdag");
  const autoHtml = `<h3 style="margin:22px 0 4px;color:#5A0F14">🤖 Dit gaat deze week vanzelf (${auto.length})</h3><p style="margin:0 0 8px;color:#777;font-size:13px">Hier hoef je niets voor te doen. Wie zich intussen aanmeldt of betaalt, krijgt geen herinnering meer.</p><ul style="padding-left:18px;margin:0">${auto.map((r) => `<li style="margin:0 0 6px">${r}</li>`).join("")}</ul>`;
  const todo = kansen.length ? `<p style="margin:14px 0 0;background:#F9D9DF;border-radius:12px;padding:12px 14px"><b>Jouw to-do deze week:</b> ${kansen.length} ${kansen.length === 1 ? "meid" : "meiden"} een persoonlijk berichtje sturen (zie Kansen). De rest gaat automatisch.</p>` : `<p style="margin:14px 0 0;background:#F9D9DF;border-radius:12px;padding:12px 14px"><b>Jouw to-do deze week:</b> niets dringends, alles gaat automatisch ☕</p>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#3A1A1C;max-width:640px">
<h2 style="color:#5A0F14;margin:0 0 4px">Weekoverzicht Women's Meetups ☕</h2><p style="margin:0;color:#777">Wie je deze week niet wilt verliezen. Herinneringen gaan automatisch vanaf hello@; hieronder zie je wie wat kreeg en wanneer de volgende komt.</p>
${todo}
${autoHtml}
${sec("✨ Kansen: hier helpt een persoonlijk berichtje", "Alle automatische herinneringen gehad, maar wel interesse getoond.", kansen)}
${sec("Kortingscode nog niet gebruikt", "Kregen een persoonlijke kortingscode maar boekten nog niet.", d.promo.map((p) => `${who(p)}<br><small>Code ${esc(p.code)} (t/m ${dag(p.until)}) · gestuurd ${dag(p.mailed)} · ${p.clicks ? `${p.clicks}x geklikt in mail` : "nog niet geklikt"}${p.seen ? ` · ${p.seen}x boekpagina bekeken` : ""}${p.copied ? " · code gekopieerd" : ""}<br>${p.reminded ? `herinnering &ldquo;laatste stap&rdquo; gestuurd ${dag(p.reminded)}` : next(p.next)}</small>`))}
${sec("Aangemeld maar niet betaald", "Kwamen tot de betaling maar rondden die niet af. Gasten staan hier niet in, die betalen niet.", d.unpaid.map((p) => `${who(p)} · ${ev(p.event)}<br><small>${p.nudges ?? 0} van 3 betaalherinneringen gehad${p.last ? ` (laatste ${dag(p.last)})` : ""} · ${p.code ? `krijgt in plaats daarvan de herinnering voor code ${esc(p.code)}` : next(p.next)}</small>`))}
${sec("Formulier niet afgemaakt", "Vulden hun e-mail in maar maakten het formulier niet af.", d.leads.map((p) => `${who(p)} · ${ev(p.event)}<br><small>Gestopt bij stap ${(p.page ?? 0) + 1} van 5 · ${p.nudges ?? 0} van 2 herinneringen gehad${p.last ? ` (laatste ${dag(p.last)})` : ""} · ${next(p.next)}</small>`))}
${sec("Op de wachtlijst", "Hoop op een plek. Even laten weten dat je ze ziet doet veel.", d.waitlist.map((p) => `${who(p)} · ${ev(p.event)}`))}
${sec("Nieuw deze week", "Alle nieuwe aanmeldingen van de afgelopen 7 dagen.", d.new.map((p) => `${who(p)} · ${ev(p.event)} · ${p.guest ? `<b style="color:#B03A57">💌 GAST, gratis via uitnodiging (${esc(p.guest)}), heeft niet betaald</b>` : p.waitlist ? "wachtlijst" : p.paid ? "betaald ✓" : "nog niet betaald"}`))}
<p style="margin-top:24px;color:#999;font-size:12px">Automatisch elke maandagochtend. Telefoonnummers openen WhatsApp.</p></div>`;
  const ld = await rpc<{ started: number; finished: number; nudged: number; came_back: number; open: { name: string; email: string; page: number; event: string; nudged: boolean }[] } | null>("lead_digest", { p_token: token() }).catch(() => null);
  const leadHtml = ld ? `<h3 style="margin:22px 0 4px;color:#5A0F14">Aanmeldformulier deze week</h3><p style="margin:0 0 8px">${ld.started} begonnen · ${ld.finished} afgemaakt · ${ld.nudged} herinnering gekregen · <b>${ld.came_back} kwamen daarna toch terug</b></p>`
 : "";
  const html2 = html.replace("<p style=\"margin-top:24px", leadHtml + "<p style=\"margin-top:24px");
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  const r = await resendPost({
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
    const r = await resendPost({
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [s.email], reply_to: INBOX, headers: UNSUB, subject: lang === "nl" ? "Neem plaats aan tafel! ☕" : "Take your seat at the table! ☕",
        html: mailPayNudge(lang, { name: s.name, event_id: s.event_id, link: payUrl(s.id, lang), hot: hot[s.event_id] ?? 0 }) }),
    }).catch(() => null);
    if (r?.ok) { await logMail(s.email, s.name, "paynudge", lang === "nl" ? "Neem plaats aan tafel! ☕" : "Take your seat at the table! ☕", s.event_id); await rpc("pay_nudged", { p_token: token(), p_id: s.id }).catch(() => null); sent++; await new Promise((ok) => setTimeout(ok, 600)); }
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
    const r = await resendPost({
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [l.email], reply_to: INBOX, headers: UNSUB, subject: lang === "nl" ? "Je bent begonnen aan je match, geweldig! ☕" : "You started your match, amazing! ☕", html: mailQuizNudge(lang, { name: l.name, link, hot: l.event_id ? hot[l.event_id] ?? 0 : 0 }) }),
    }).catch(() => null);
    if (r?.ok) { await logMail(l.email, l.name, "leadnudge", lang === "nl" ? "Je bent begonnen aan je match, geweldig! ☕" : "You started your match, amazing! ☕", l.event_id ?? ""); await rpc("lead_nudged", { p_token: token(), p_id: l.id }).catch(() => null); sent++; await new Promise((ok) => setTimeout(ok, 600)); }
  }
  return sent;
}

/** Automatic, once per personal code: got a WL code 4+ days ago, hasn't booked. "One last step". */
export async function sendCodeReminders() {
  const list = (await rpc<{ code: string; email: string; name: string; lang: string; until: string }[]>("code_reminder_due", { p_token: token() })) ?? [];
  const key = process.env.RESEND_API_KEY;
  if (!key || !list.length) return 0;
  const next = await nextTable(); // the next open table, for the big date button
  let sent = 0;
  for (const g of list) {
    const lang: Lang = g.lang === "nl" ? "nl" : "en";
    const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
    const until = new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", { day: "numeric", month: "long", timeZone: "Europe/Amsterdam" }).format(new Date(new Date(g.until).getTime() - 1000));
    const r = await resendPost({
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [g.email], reply_to: INBOX, headers: UNSUB, subject: lang === "nl" ? "Nog één laatste stap voor je plek 💕" : "Just one last step for your seat 💕", html: mailCodeReminder(lang, { name: g.name, code: g.code, base, until, next }) }),
    }).catch(() => null);
    if (r?.ok) { await logMail(g.email, g.name, "codereminder", lang === "nl" ? "Nog één laatste stap voor je plek 💕" : "Just one last step for your seat 💕", g.code); await rpc("code_reminded", { p_token: token(), p_code: g.code }).catch(() => null); sent++; await new Promise((ok) => setTimeout(ok, 600)); }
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

/** Welcome mail for the footer mailing list: sent once, right away. */
export async function sendNewsletterWelcome(id: string) {
  const w = await rpc<{ email: string; name: string | null; lang: string; token: string } | null>("newsletter_welcome_take", { p_token: token(), p_id: id }).catch(() => null);
  if (!w) return false;
  const lang: Lang = w.lang === "nl" ? "nl" : "en";
  const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
  const unsub = `${base}/api/unsubscribe?t=${w.token}`;
  const subject = lang === "nl" ? "Welkom bij Women's Meetups in Amsterdam 💕" : "Welcome to Women's Meetups in Amsterdam 💕";
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const r = await resendPost({
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [w.email], reply_to: INBOX, headers: { "List-Unsubscribe": `<${unsub}>, <mailto:${INBOX}?subject=unsubscribe>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, subject, html: mailNewsletterWelcome(lang, { name: w.name, base, unsub }) }),
  }).catch(() => null);
  if (r?.ok) await logMail(w.email, w.name ?? "", "welcome", subject);
  return !!r?.ok;
}

/** Weekly "Sunday Sips": sends an approved issue (Thursday 9:00) in small batches, each girl once, in her own language. */
export async function sendNewsletters() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  type Due = { id: string; subject_nl: string; subject_en: string; issue_nl: NewsletterIssue; issue_en: NewsletterIssue; to: { email: string; name: string | null; lang: string; token: string }[] };
  // Proof for Boanna the day before: if she says nothing, it goes out as planned.
  const [proof, next] = await Promise.all([
    rpc<{ id: string; subject_nl: string; issue_nl: NewsletterIssue; send_at: string } | null>("newsletter_proof_due", { p_token: token() }).catch(() => null),
    nextTable(), // the next open table, for the big date button on top
  ]);
  if (proof) {
    const when = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(new Date(proof.send_at));
    const r = await resendPost({
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [INBOX], subject: `[Proef] ${proof.subject_nl}`, html: `<div style="font-family:Arial,sans-serif;background:#FFF4D6;padding:12px 16px;border-radius:12px;margin:12px;color:#5A0F14"><b>Proef voor jou, Boanna.</b> Deze Sunday Sips gaat automatisch op <b>${when}</b> naar de hele lijst. Vind je hem mooi? Dan hoef je niks te doen. Iets aanpassen? Zeg het tegen Claude.</div>` + mailNewsletter("nl", { name: "Boanna", base: "https://womensmeetupsinamsterdam.nl", unsub: "#", issue: proof.issue_nl, next }) }),
    }).catch(() => null);
    if (r?.ok) await rpc("newsletter_proofed", { p_token: token(), p_issue: proof.id }).catch(() => null);
  }
  const d = await rpc<Due | null>("newsletter_due", { p_token: token(), p_limit: 40 }).catch(() => null);
  if (!d) return 0;
  if (!d.to.length) { await rpc("newsletter_finished", { p_token: token(), p_issue: d.id }).catch(() => null); return 0; }
  let sent = 0;
  for (const g of d.to) {
    const lang: Lang = g.lang === "nl" ? "nl" : "en";
    const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
    const unsub = `${base}/api/unsubscribe?t=${g.token}`;
    const subject = lang === "nl" ? d.subject_nl : d.subject_en;
    const r = await resendPost({
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [g.email], reply_to: INBOX, headers: { "List-Unsubscribe": `<${unsub}>, <mailto:${INBOX}?subject=unsubscribe>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, subject, html: mailNewsletter(lang, { name: g.name, base, unsub, issue: lang === "nl" ? d.issue_nl : d.issue_en, issueId: d.id, next }) }),
    }).catch(() => null);
    if (r?.ok) { await rpc("newsletter_delivered", { p_token: token(), p_issue: d.id, p_email: g.email }).catch(() => null); await logMail(g.email, g.name ?? "", "newsletter", subject, d.id); sent++; }
    await new Promise((ok) => setTimeout(ok, 600));
  }
  return sent;
}

/** One personal follow-up from the Mail-agent (since 28 Dec 2026 automatic, Boanna: "de agents doen alles vanzelf"). Logged like every mail. */
export async function sendPersonal(m: { mail_to: string; mail_name?: string | null; mail_subject?: string | null; mail_lang?: string | null; body: string }) {
  const lang: Lang = m.mail_lang === "nl" ? "nl" : "en";
  const subject = m.mail_subject || (lang === "nl" ? "Even een berichtje van Boanna" : "A little note from Boanna");
  return resend(m.mail_to, subject, mailPersonal(lang, { text: m.body }), { name: m.mail_name ?? "", kind: "persoonlijk" });
}

/** Sends the Mail-agent's personal mails that are waiting. Each is claimed first (sent_at), so it never goes out twice. */
export async function sendAgentMails() {
  const list = (await rpc<{ id: number; mail_to: string; mail_name: string; mail_subject: string; mail_lang: string; body: string }[]>("agent_mail_outbox", { p_token: token() }).catch(() => null)) ?? [];
  let sent = 0;
  for (const m of list) {
    const ok = await sendPersonal(m).catch(() => false);
    await rpc("agent_mail_sent", { p_token: token(), p_id: m.id, p_ok: !!ok }).catch(() => null);
    if (ok) sent++;
    await new Promise((r) => setTimeout(r, 600));
  }
  return sent;
}

/**
 * Weekrapport van de agents (Boanna 30 dec 2026: "Info / overzichtjes voortaan in een weekmail aan mezelf").
 * The overviews (kind='info') of Cijfers and Conversie no longer show in the dashboard; once a week they go to hello@ in one mail.
 * Claimed first (status 'verzenden'), then mailed, then 'gemaild', so it never goes out twice. Nothing waiting = no mail.
 */
export type AgentReportItem = { id: number; agent: string; title?: string | null; body: string; created_at: string };
const REPORT_AGENTS: [string, string][] = [["cijfers", "📈 Cijfers"], ["conversie", "🎯 Conversie"]];
export function agentReportHtml(items: AgentReportItem[]) {
  const esc = (x: unknown) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const dag = (x: string) => new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/Amsterdam" }).format(new Date(x));
  // Long words (links, numbers) may wrap instead of pushing the mail sideways on a phone.
  const card = (i: AgentReportItem) => `<div style="background:#FFFFFF;border-radius:14px;padding:14px 16px;margin:0 0 12px;border:1px solid #F3D3DA">
<p style="margin:0 0 2px;font-weight:bold;color:#5A0F14;font-size:16px">${esc(i.title || "Overzicht")}</p>
<p style="margin:0 0 10px;color:#9B7A7E;font-size:12px">${esc(dag(i.created_at))}</p>
${i.body.split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l) => `<p style="margin:0 0 8px;overflow-wrap:anywhere;word-break:break-word">${esc(l)}</p>`).join("")}
</div>`;
  const known = new Set(REPORT_AGENTS.map((a) => a[0]));
  const blocks: [string, AgentReportItem[]][] = [...REPORT_AGENTS.map(([k, n]) => [n, items.filter((i) => i.agent === k)] as [string, AgentReportItem[]]), ["📌 Overige agents", items.filter((i) => !known.has(i.agent))]];
  const used = blocks.filter((b) => b[1].length);
  const names = used.map((b) => b[0].replace(/^\S+\s/, "")).join(" en ").replace(/ en (?=.* en )/g, ", ");
  return `<div style="background:#FBF3EA;padding:16px 12px;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#3A1A1C">
<div style="max-width:620px;margin:0 auto">
<h2 style="color:#5A0F14;margin:0 0 6px;font-size:22px">Weekrapport van je agents 📈</h2>
<p style="margin:0 0 16px;background:#F9D9DF;border-radius:12px;padding:10px 14px">${items.length} ${items.length === 1 ? "overzichtje" : "overzichtjes"} van ${esc(names.toLowerCase())}, alles op één plek. Je hoeft hier niets mee te doen, het is ter info ☕</p>
${used.map(([n, list]) => `<h3 style="color:#5A0F14;margin:18px 0 8px;font-size:17px">${n}</h3>${list.map(card).join("")}`).join("")}
<p style="margin:20px 0 0;color:#9B7A7E;font-size:12px">Automatisch elke maandagochtend. Iets aanpassen? Zeg het tegen Claude.</p>
</div></div>`;
}

export async function sendAgentReport() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  const items = (await rpc<AgentReportItem[]>("agent_report_claim", { p_token: token() }).catch(() => null)) ?? [];
  if (!items.length) return 0;
  const r = await resendPost({
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [INBOX], subject: "Weekrapport van je agents 📈", html: agentReportHtml(items) }),
  }).catch(() => null);
  const ok = !!r?.ok;
  if (!ok) console.error("[agent report]", r?.status);
  await rpc("agent_report_done", { p_token: token(), p_ids: items.map((i) => i.id), p_ok: ok }).catch(() => null);
  return ok ? items.length : 0;
}
