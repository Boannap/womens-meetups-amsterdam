import { rpc } from "./supa";
/**
 * Short notes to Boanna's own inbox only (hello@). Never to anyone else.
 */
import events from "./events.json";
import { quizTraits, LEGACY_QUIZ_NL } from "./quiz";
import content from "./content.json";
import { planTables, toGuest, LANG_NL, type PlanTable } from "./tables";
import { reviewKey } from "./reviewKey";

const TYPES: Record<string, string> = { chatter: "Kletskous", connector: "Verbinder", explorer: "Ontdekker", listener: "Luisteraar" };
const LETTERS: Record<string, string> = { E: "Extravert", I: "Introvert", N: "Intuïtief", S: "Praktisch", F: "Gevoel", T: "Denker", P: "Spontaan", J: "Planner" };
const INBOX = "hello@womensmeetupsinamsterdam.com";
const SEATS = 6, MAX_TABLES = 4;
const TZ = "Europe/Amsterdam";

type Person = {
  name?: string; age?: string; personality?: string; language?: string; speaks?: string | null; field?: string; discount_pct?: number | null; promo_code?: string | null;
  email?: string; phone?: string; contact_pref?: string; instagram?: string; hoping?: string[] | null; hobbies?: string;
  found_via?: string; table_wish?: string; newsletter?: boolean; quiz?: (number | null)[] | null;
  created_at?: string; paid_at?: string; amount_cents?: number | null;
  form_ease?: string; site_lang?: string; whatsapp_consent?: boolean; referral_group?: string | null;
};
type Ev = { event_id: string; paid: number; waitlist: number; unpaid: number; open_tables: number };

async function summary(): Promise<Ev[]> {
  const today = new Date().toISOString().slice(0, 10);
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/signup_summary`, {
    method: "POST",
    headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_today: today }),
  }).catch(() => null);
  const d = r && r.ok ? await r.json().catch(() => null) : null;
  return d?.ok ? (d.events as Ev[]) : [];
}

type PlanRow = { waitlist: number; open: number; guests: Parameters<typeof toGuest>[0][] };
async function plans(): Promise<Record<string, PlanRow>> {
  const today = new Date().toISOString().slice(0, 10);
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/table_plan`, {
    method: "POST",
    headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_today: today }),
  }).catch(() => null);
  const d = r && r.ok ? await r.json().catch(() => null) : null;
  return d && typeof d === "object" ? d : {};
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const dateNl = (id: string) => {
  const d = new Date(`${id}T12:00:00`);
  return isNaN(+d) ? id : new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric" }).format(d);
};
const meetupNl = (id: string) => {
  const e = (events as { id: string; date: string }[]).find((x) => x.id === id);
  if (!e) return dateNl(id);
  const d = new Date(e.date);
  return new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(d);
};
const whenNl = (iso?: string) =>
  new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(iso ? new Date(iso) : new Date());
const ordinal = (n: number) => (n === 1 ? "Eerste" : n === 2 ? "Tweede" : n === 3 ? "Derde" : `${n}e`);

function seatChips(plan: PlanTable[], paid: number) {
  const counts = Array.from({ length: MAX_TABLES }, (_, i) => plan.length ? (plan[i]?.guests.length ?? 0) : Math.max(0, Math.min(SEATS, paid - i * SEATS)));
  return `<div style="margin:8px 0 2px">${counts.map((n, i) => n
    ? `<span style="display:inline-block;margin:0 6px 6px 0;background:#5A0F14;color:#F9D9DF;border-radius:10px;padding:6px 10px;font:bold 13px Arial,sans-serif;white-space:nowrap">Tafel ${i + 1} · ${n}/${SEATS}</span>`
    : `<span style="display:inline-block;margin:0 6px 6px 0;background:#EDE6E1;color:#A89A96;border-radius:10px;padding:6px 10px;font:13px Arial,sans-serif;white-space:nowrap">Tafel ${i + 1} · 0/${SEATS}</span>`).join("")}</div>`;
}

export function planHtml(tables: PlanTable[]) {
  return tables.map((tb, ti) => {
    const dots = Array.from({ length: SEATS }, (_, i) =>
      `<span style="display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:3px;background:${i < tb.guests.length ? "#5A0F14" : "#F3D3DA"}"></span>`).join("");
    const people = tb.guests.map((g) => `<div style="font:13px Arial,sans-serif;color:#2A1416;margin:3px 0">• <b>${esc(g.name)}</b>${g.age ? `, ${g.age}` : ""}${g.code ? ` · ${esc(g.code)}` : ""} · ${g.lang === "nl" ? "NL" : g.lang === "en" ? "EN" : "NL/EN"}${g.group ? (() => { const mates = tb.guests.filter((o) => o.group === g.group && o !== g).map((o) => o.name).join(", "); return ` <span style="display:inline-block;background:#F9D9DF;color:#5A0F14;border-radius:999px;padding:1px 8px;font:bold 11px Arial,sans-serif">💌 genodigde${mates ? ` · samen met ${esc(mates)}` : ""}</span>`; })() : ""}${g.tags.length ? `<span style="color:#8a6466;font-size:11px"> · ${esc(g.tags.join(", "))}</span>` : ""}${g.wish ? `<br><span style="color:#8a6466;font-style:italic">&ldquo;${esc(g.wish.slice(0, 120))}&rdquo;</span>` : ""}</div>`).join("");
    const notes = tb.notes.length ? `<div style="font:12px Arial,sans-serif;color:#C0392B;margin-top:4px">Let op: ${esc(tb.notes.join(" · "))}</div>` : "";
    return `<div style="background:#fff;border-radius:10px;padding:10px 12px;margin:8px 0 0">
      <div style="font:bold 13px Arial,sans-serif;color:#5A0F14">Tafel ${ti + 1} · ${LANG_NL[tb.lang]}${tb.ages ? ` · ${tb.ages} jaar` : ""} · ${tb.guests.length}/${SEATS}</div>
      <div style="margin:5px 0 4px">${dots}</div>${people}${notes}</div>`;
  }).join("");
}

export async function notifySignup(kind: "paid" | "waitlist" | "free", eventId: string, p: Person, tableFull?: { paid: number; open: number }, seatOverride?: number) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const [evs, pl] = await Promise.all([summary(), plans()]);
  const planFor = (id: string) => { const r = pl[id]; return r && r.guests.length ? planTables(r.guests.map(toGuest)) : []; };
  const ev = evs.find((e) => e.event_id === eventId);
  const paidNow = ev?.paid ?? (kind === "paid" ? 1 : 0);
  const name = p.name || "Iemand";
  const traits = Array.isArray(p.quiz) ? quizTraits(p.quiz, (p as { quiz_v?: number }).quiz_v ?? 3) : null;
  const code = traits?.code ?? "";
  const typeTxt = [TYPES[p.personality ?? ""] ?? p.personality, code ? `${code} (${code.split("").map((c) => LETTERS[c] ?? c).join(" · ")})` : ""].filter(Boolean).join(" · ");
  const seat = kind === "paid" ? (seatOverride || paidNow) : 0;
  const table = seat ? Math.ceil(seat / SEATS) : 0;
  const seatInTable = seat ? ((seat - 1) % SEATS) + 1 : 0;
  const left = MAX_TABLES * SEATS - paidNow;
  const guestCode = (p.table_wish ?? "").match(/^\[Genodigde ([^\]]+)\]/)?.[1] ?? "";
  const guests = await rpc<number>("guest_count2", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_event: eventId }).catch(() => 0) ?? 0;

  const headline = guestCode
    ? `🎟️ Genodigde aangemeld voor ${dateNl(eventId)}!`
    : kind === "paid"
    ? `${ordinal(seat)} aanmelding voor ${dateNl(eventId)}!`
    : kind === "waitlist" ? `${name} staat op de wachtlijst` : `Nieuwe aanmelding voor ${dateNl(eventId)}`;
  const sub = guestCode
    ? `${name} komt als jouw gast (gratis) · ${seat ? `${ordinal(seat)} aanmelding · ` : ""}${guests} ${guests === 1 ? "genodigde" : "genodigden"} op deze datum`
    : kind === "paid"
    ? `${name} zit aan tafel ${table}, stoel ${seatInTable}/${SEATS}${guests ? ` · waarvan ${guests} ${guests === 1 ? "genodigde" : "genodigden"}` : ""}`
    : kind === "waitlist" ? `Voor ${dateNl(eventId)}` : `${name} heeft zich aangemeld (nog niet betaald)`;

  const rows: [string, string][] = [
    ["Meetup", meetupNl(eventId)],
    ["Kortingscode", p.promo_code && !guestCode ? `${p.promo_code} (${p.discount_pct ?? 0}% korting)` : ""],
    ["Genodigde", guestCode ? `JA, gratis (${guestCode})` : ""],
    ["Genodigden op deze datum", guestCode ? String(guests) : ""],
    [kind === "paid" ? "Betaald op" : "Aangemeld op", whenNl(kind === "paid" ? p.paid_at : p.created_at)],
    ...(kind === "paid" && p.amount_cents ? [["Bedrag", `€${(p.amount_cents / 100).toFixed(2).replace(".", ",")}${p.discount_pct ? (p.promo_code ? ` (${p.discount_pct}% korting met code ${p.promo_code})` : ` (${p.discount_pct}% vriendinnenkorting)`) : ""}`] as [string, string]] : []),
    ["Naam", `${name}${p.age ? `, ${p.age}` : ""}`],
    ["E-mail", p.email ?? ""],
    ["WhatsApp", p.contact_pref === "whatsapp_email" ? (p.phone ?? "") : ""],
    ["Instagram", p.instagram ? `@${p.instagram.replace(/^@/, "")}` : ""],
    ["Type", typeTxt],
    ["Spreekt zelf het liefst", p.speaks === "nl" ? "Nederlands" : p.speaks === "en" ? "Engels" : p.speaks === "other" ? "een andere taal" : ""],
    ["Zit graag aan een", (() => { const l = (p.language ?? "").toLowerCase(); return !l ? "" : /dutch|nederland/.test(l) ? "Nederlandstalige tafel" : /^english|^engels/.test(l) ? "Engelstalige tafel" : "maakt niet uit welke tafel"; })()],
    ["Werk", p.field ?? ""],
    ["Hoopt op", (p.hoping ?? []).join(", ")],
    ["Hobby's", p.hobbies ?? ""],
    ["Tafelwens", p.table_wish ?? ""],
    ["Gevonden via", p.found_via ?? ""],
    ["Nieuwsbrief", p.newsletter ? "ja" : "nee"],
    ["WhatsApp-akkoord", p.contact_pref === "whatsapp_email" ? (p.whatsapp_consent ? "ja" : "nee") : ""],
    ["Site-taal", p.site_lang === "nl" ? "Nederlands" : p.site_lang === "en" ? "Engels" : ""],
    ["Formulier", p.form_ease ?? ""],
    ["Vriendinnenlink", p.referral_group ? "ja, via een vriendin" : ""],
  ].filter(([, v]) => v) as [string, string][];
  const CUR = (content as unknown as { nl: { quiz: [string, string[]][] } }).nl.quiz;
  const QUIZ = Array.isArray(p.quiz) && p.quiz.length === LEGACY_QUIZ_NL.length ? LEGACY_QUIZ_NL : CUR;
  const quizRows: [string, string][] = Array.isArray(p.quiz)
    ? p.quiz.map((a, i) => [QUIZ[i]?.[0] ?? `Vraag ${i + 1}`, a === null || a === undefined ? "-" : (QUIZ[i]?.[1]?.[a] ?? String(a))] as [string, string])
    : [];

  const lines = [`Hoi Boanna!`, ``, headline, sub, ``, ...rows.map(([k, v]) => `${k}: ${v}`)];
  if (quizRows.length) lines.push(``, `Quiz:`, ...quizRows.map(([q, a]) => `• ${q} ${a}`));
  if (tableFull) lines.push(``, `Tafel ${tableFull.paid / SEATS} is nu vol!`);
  if (evs.length) {
    lines.push(``, `Stand per datum:`);
    for (const e of [...evs].sort((a, b) => Number(b.event_id === eventId) - Number(a.event_id === eventId))) {
      lines.push(`• ${dateNl(e.event_id)}: ${e.paid} van ${MAX_TABLES * SEATS} plekken bezet, nog ${MAX_TABLES * SEATS - e.paid} vrij${e.waitlist && (e.paid >= MAX_TABLES * SEATS || e.event_id === "2026-12-20") ? ` · wachtlijst: ${e.waitlist}` : ""}`);
      if (e.event_id === eventId) planFor(e.event_id).forEach((tb, i) => lines.push(`   Tafel ${i + 1} (${LANG_NL[tb.lang]}${tb.ages ? `, ${tb.ages} jaar` : ""}): ${tb.guests.map((g) => g.name).join(", ")}${tb.notes.length ? ` [let op: ${tb.notes.join(", ")}]` : ""}`));
    }
  }
  lines.push(``, `Dashboard: https://womensmeetupsinamsterdam.com/dashboard`);

  const detail = rows.map(([k, v]) =>
    `<tr><td style="padding:7px 14px 7px 0;font:13px Arial,sans-serif;color:#8a6466;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:7px 0;font:15px Arial,sans-serif;color:#2A1416;vertical-align:top">${esc(v)}</td></tr>`).join("");
  const quizHtml = quizRows.length ? `<div style="font:bold 12px Arial,sans-serif;letter-spacing:3px;color:#5A0F14;margin:22px 0 8px">QUIZANTWOORDEN</div>` + quizRows.map(([q, a]) =>
    `<div style="font:13px Arial,sans-serif;color:#8a6466;margin-top:8px">${esc(q)}</div><div style="font:15px Arial,sans-serif;color:#2A1416">${esc(a)}</div>`).join("") : "";
  const stand = [...evs].sort((a, b) => Number(b.event_id === eventId) - Number(a.event_id === eventId)).map((e) => `
    <div style="background:#FCF8F1;border-radius:14px;padding:14px 16px;margin:0 0 10px">
      <div style="font:bold 15px Arial,sans-serif;color:#5A0F14;margin-bottom:6px">${esc(dateNl(e.event_id))}${e.event_id === eventId ? " ✨" : ""}</div>
      <div style="font:14px Arial,sans-serif;color:#4a2a2d;margin-bottom:4px">${e.paid} van ${MAX_TABLES * SEATS} plekken bezet · nog <b>${MAX_TABLES * SEATS - e.paid}</b> vrij</div>
      ${e.waitlist && (e.paid >= MAX_TABLES * SEATS || e.event_id === "2026-12-20") ? `<div style="display:inline-block;font:bold 13px Arial,sans-serif;color:#5A0F14;background:#F9D9DF;border-radius:999px;padding:3px 10px;margin-bottom:4px">⏳ Wachtlijst: ${e.waitlist}</div>` : ""}
      ${seatChips(planFor(e.event_id), e.paid)}
      ${e.paid && e.event_id === eventId ? `<div style="font:12px Arial,sans-serif;color:#8a6466;margin-top:6px">Voorstel tafelindeling (taal, leeftijd en een mix van praters en luisteraars):</div>${planHtml(planFor(e.event_id))}` : ""}
    </div>`).join("");
  const banner = tableFull ? `<div style="background:#F3A9B8;color:#5A0F14;border-radius:12px;padding:12px 16px;font:bold 15px Arial,sans-serif;margin:0 0 16px">🎉 Tafel ${tableFull.paid / SEATS} is nu vol!</div>` : "";

  const html = `<!doctype html><html><body style="margin:0;background:#F6EEE3">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6EEE3"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">
<tr><td style="background:#5A0F14;border-radius:22px 22px 0 0;padding:26px 28px">
  <div style="font:bold 12px Arial,sans-serif;letter-spacing:3px;color:#F3A9B8">${kind === "paid" ? "NIEUWE PLEK GEBOEKT" : kind === "waitlist" ? "WACHTLIJST" : "NIEUWE AANMELDING"}</div>
  <div style="font:bold 28px Georgia,serif;color:#FCF8F1;margin-top:10px;line-height:1.15">${esc(headline)}</div>
  <div style="font:italic 18px Georgia,serif;color:#F3A9B8;margin-top:8px">${esc(sub)}</div>
</td></tr>
<tr><td style="background:#ffffff;padding:24px 28px">
  ${banner}
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%">${detail}</table>
  ${quizHtml}
</td></tr>
<tr><td style="background:#F9D9DF;padding:22px 28px">
  <div style="font:bold 12px Arial,sans-serif;letter-spacing:3px;color:#5A0F14;margin-bottom:12px">STAND PER DATUM</div>
  ${stand || `<div style="font:14px Arial,sans-serif;color:#4a2a2d">Nog geen aanmeldingen.</div>`}
</td></tr>
<tr><td style="background:#5A0F14;border-radius:0 0 22px 22px;padding:20px 28px" align="center">
  <a href="https://womensmeetupsinamsterdam.com/dashboard" style="display:inline-block;background:#F3A9B8;color:#5A0F14;border-radius:999px;padding:12px 26px;font:bold 15px Arial,sans-serif;text-decoration:none">Open je dashboard →</a>
  <div style="font:12px Arial,sans-serif;color:#F3A9B8;margin-top:14px">Alleen voor jou · women's meetups in Amsterdam</div>
</td></tr>
</table></td></tr></table></body></html>`;

  const subject = guestCode ? `🎟️ Genodigde: ${name} (gratis) · ${dateNl(eventId)} · ${guests} ${guests === 1 ? "genodigde" : "genodigden"}`
    : tableFull ? `🎉 Tafel vol: ${dateNl(eventId)}`
    : kind === "paid" ? `${ordinal(seat)} aanmelding: ${name} (tafel ${table}, ${seatInTable}/${SEATS}) · ${dateNl(eventId)}`
    : kind === "waitlist" ? `Wachtlijst: ${name} (${dateNl(eventId)})` : `Nieuwe aanmelding: ${name} (${dateNl(eventId)})`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `Women's Meetups site <${INBOX}>`, to: [INBOX], subject, text: lines.join("\n"), html }),
  }).catch((e) => console.error("[notify]", e));
}

/** New review from the open review form: a short mail to Boanna's own inbox. */
const BEST_NL: Record<string, string> = { people: "De meiden", cards: "De kaartjes", cafe: "Het café", vibe: "De sfeer", other: "Anders" };
const AGAIN_NL: Record<string, string> = { yes: "Zeker", maybe: "Misschien", no: "Nee" };
export async function notifyReview(r: { id: string; name: string; age?: number; event: string; rating: number; match_pct: number; again: string; best: string[]; best_other?: string; comment: string; anonymous: boolean; src?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const who = r.age ? `${r.name} (${r.age})` : r.name;
  const hearts = "♥".repeat(r.rating) + "♡".repeat(5 - r.rating);
  const best = r.best.map((b) => (b === "other" && r.best_other ? `Anders: ${r.best_other}` : BEST_NL[b] ?? b)).join(", ");
  const rows: [string, string][] = [
    ["Meetup", meetupNl(r.event)], ["Cijfer", `${hearts} (${r.rating}/5)`], ["Klikte het", `${r.match_pct}%`],
    ["Komt nog eens", AGAIN_NL[r.again] ?? r.again], ["Het leukst", best], ["Op de website", r.anonymous ? "Alleen anoniem" : "Met voornaam"],
    ...(r.src ? [["Via", r.src] as [string, string]] : []),
  ];
  const html = `<!doctype html><html><body style="margin:0;background:#F6EEE3"><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FCF8F1;border-radius:22px;border:2px solid #5A0F14">
<tr><td style="padding:26px 28px 8px;font:bold 22px Arial,sans-serif;color:#5A0F14">💌 Nieuwe review van ${esc(who)}</td></tr>
<tr><td style="padding:6px 28px 4px"><div style="background:#F9D9DF;border-radius:16px;padding:16px 18px;font:16px/1.5 Arial,sans-serif;color:#5A0F14">&ldquo;${esc(r.comment)}&rdquo;</div></td></tr>
<tr><td style="padding:12px 28px 6px"><table cellpadding="0" cellspacing="0" style="font:14px/1.5 Arial,sans-serif;color:#5A0F14">${rows.map(([k, v]) => `<tr><td style="padding:3px 14px 3px 0;color:#8a6f6f;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:3px 0">${esc(v)}</td></tr>`).join("")}</table></td></tr>
<tr><td style="background:#5A0F14;border-radius:0 0 20px 20px;padding:18px 28px" align="center">
<a href="https://womensmeetupsinamsterdam.com/api/review-publish?id=${r.id}&on=1&k=${reviewKey(r.id)}" style="display:inline-block;margin:4px;background:#F3A9B8;color:#5A0F14;border-radius:999px;padding:12px 22px;font:bold 14px Arial,sans-serif;text-decoration:none;white-space:nowrap">✓ Zet op de website</a>
<a href="https://womensmeetupsinamsterdam.com/api/review-publish?id=${r.id}&on=0&k=${reviewKey(r.id)}" style="display:inline-block;margin:4px;background:#5A0F14;color:#F9D9DF;border:2px solid #F3A9B8;border-radius:999px;padding:10px 20px;font:bold 14px Arial,sans-serif;text-decoration:none;white-space:nowrap">Niet op de website</a>
</td></tr></table></td></tr></table></body></html>`;
  const text = [`Nieuwe review van ${who}`, "", `"${r.comment}"`, "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `Women's Meetups site <${INBOX}>`, to: [INBOX], subject: `💌 Review van ${who} · ${hearts}`, text, html }),
  }).catch((e) => console.error("[notify review]", e));
}

/** New message via the contact form: a short note to Boanna's own inbox (reply goes straight to the sender). */
const TOPIC_NL: Record<string, string> = { meetup: "Vraag over meetup", aanmelding: "Vraag over boeking", samenwerken: "Samenwerken", host: "Wil host worden", idee: "Idee of tip", anders: "Iets anders" };

/** Quick, simple check of a contact message, so Boanna sees at a glance whether it looks real. */
export function contactCheck(m: { email: string; message: string; topic: string }): { spam: boolean; why: string[] } {
  const t = m.message.toLowerCase();
  const why: string[] = [];
  const sales = [
    [/add your business|list your business|free listing|catalogue|directory|vermelding/, "biedt een (gratis) vermelding in een gids of lijst aan, een bekende spamtruc"],
    [/reply ["“']?yes|antwoord ["“']?ja/, "vraagt om alleen \"yes\" terug te mailen, zo checken spammers of je adres werkt"],
    [/\bseo\b|backlink|guest post|google ranking|first page of google|website design|web design|redesign your/, "verkoopt marketing of websitediensten"],
    [/crypto|bitcoin|investment|loan|lening|forex/, "gaat over geld, beleggen of leningen"],
    [/no commission|costs you nothing|100% free|limited offer|act now/, "gebruikt standaard verkooppraatjes"],
  ] as const;
  for (const [re, w] of sales) if (re.test(t)) why.push(w);
  const links = (m.message.match(/https?:\/\/|www\.|\.(com|net|io|co)\b/gi) || []).length;
  if (links >= 2) why.push("bevat meerdere links");
  if (m.topic === "meetup" && why.length && !/meetup|table|tafel|friends|vriendin|amsterdam/.test(t)) why.push("staat bij \"Vraag over meetup\", maar gaat niet over je meetups");
  const domain = m.email.split("@")[1] ?? "";
  if (why.length && domain && t.includes(domain)) why.push(`stuurt je naar de eigen site van de afzender (${domain})`);
  return { spam: why.length >= 2, why };
}

export async function notifyContact(m: { name: string; email: string; topic: string; message: string; lang: string; when?: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const topic = TOPIC_NL[m.topic] ?? (m.topic || "Bericht");
  const chk = contactCheck(m);
  const when = m.when ? new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(new Date(m.when)) : whenNl();
  const verdict = chk.spam
    ? `<div style="background:#FBE3E1;border:2px solid #C0392B;border-radius:16px;padding:14px 18px;font:15px/1.5 Arial,sans-serif;color:#7A1D14"><b style="font-size:16px">⚠️ Dit lijkt spam, niet op reageren</b><br>Waarom: ${chk.why.map(esc).join("; ")}.<br>Klik niet op de links en mail niet terug. Je kunt dit gewoon negeren.</div>`
    : `<div style="background:#E8F3EA;border:2px solid #3B7A4A;border-radius:16px;padding:14px 18px;font:15px/1.5 Arial,sans-serif;color:#24502F"><b style="font-size:16px">✅ Dit lijkt een echt bericht</b><br>${chk.why.length ? `Let wel op: ${chk.why.map(esc).join("; ")}.` : "Geen verkooppraatjes of rare links gevonden."}</div>`;
  const html = `<!doctype html><html><body style="margin:0;background:#F6EEE3"><table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FCF8F1;border-radius:22px;border:2px solid #5A0F14">
<tr><td style="padding:26px 28px 6px;font:bold 22px Arial,sans-serif;color:#5A0F14">✉️ Nieuw bericht van ${esc(m.name)}</td></tr>
<tr><td style="padding:0 28px 4px;font:14px Arial,sans-serif;color:#5A0F14">Van: <span style="white-space:nowrap;font-size:13.5px">${esc(m.email)}</span></td></tr>
<tr><td style="padding:2px 28px 12px;font:14px Arial,sans-serif;color:#8a6f6f">${esc(topic)} · ${m.lang === "en" ? "Engels" : "Nederlands"} · ${esc(when)}</td></tr>
<tr><td style="padding:0 28px 12px">${verdict}</td></tr>
<tr><td style="padding:0 28px 4px"><div style="background:#F9D9DF;border-radius:16px;padding:16px 18px;font:16px/1.5 Arial,sans-serif;color:#5A0F14;white-space:pre-wrap">${esc(m.message)}</div></td></tr>
<tr><td style="padding:12px 28px 22px;font:14px/1.5 Arial,sans-serif;color:#5A0F14">${chk.spam ? "Niet beantwoorden." : `Beantwoorden kan met "Beantwoorden" in je mail, dan gaat het naar:<br><span style="white-space:nowrap;font-size:13.5px">${esc(m.email)}</span>`}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [`Nieuw bericht van ${m.name} <${m.email}> (${topic})`, "", chk.spam ? `LIJKT SPAM: ${chk.why.join("; ")}` : "Lijkt een echt bericht.", "", m.message].join("\n");
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `Women's Meetups site <${INBOX}>`, to: [INBOX], reply_to: m.email, subject: `${chk.spam ? "⚠️ Spam? " : "✉️ "}Contactformulier: ${m.name} (${m.email})`, text, html }),
  }).catch((e) => console.error("[notify contact]", e));
}

/** A girl sent a photo with her review: save it for Boanna and mail it to her inbox as an attachment (once per review). */
export async function saveReviewPhoto(ref: string, data: unknown, socialOk: unknown) {
  if (typeof data !== "string" || !data || data.length > 1_500_000 || !/^[0-9a-f-]{36}$/i.test(ref)) return;
  const r = await rpc<string | null>("review_photo_save", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_ref: ref, p_data: data, p_social_ok: socialOk === true }).catch(() => null);
  const key = process.env.RESEND_API_KEY;
  if (!r || !key) return;
  const [name, id] = r.split("|");
  const ok = socialOk === true;
  const html = `<div style="font:15px/1.5 Arial,sans-serif;color:#5A0F14;background:#FCF8F1;padding:20px;border-radius:18px"><b>📸 ${esc(name)} stuurde een foto mee met haar review.</b><br>${ok ? "Ze vindt het goed dat de foto bij haar review en op onze socials komt." : "Ze heeft <b>niet</b> aangevinkt dat de foto op de site of socials mag, dus alleen voor jou."}<br><br>Laat Claude weten of hij bij haar review op de site moet en of er een review-post van komt. (review ${id})</div>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `Women's Meetups site <${INBOX}>`, to: [INBOX], subject: `📸 Foto bij review van ${name}`, html, attachments: [{ filename: `review-${name.toLowerCase()}.jpg`, content: data }] }),
  }).catch((e) => console.error("[notify review photo]", e));
}
