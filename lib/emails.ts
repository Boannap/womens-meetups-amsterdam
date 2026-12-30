import { calLinks } from "./calendar";
import { partnerMail } from "./partnerMail";
/**
 * Branded e-mails for Women's Meetups in Amsterdam.
 * Plain tables + inline styles so they look right in Gmail, Apple Mail and Outlook.
 * Nothing is sent from here: these functions only build the HTML. Sending happens via Resend,
 * and only for the moments Boanna approved (after payment, 2 days before, the morning itself, the day after).
 */
import type { Lang } from "./site";
import { quizTraits } from "./quiz";
import { pickNextTable, shortDay, type NextTable } from "./nextTable";

export const MAIL_BASE = "https://womensmeetupsinamsterdam.nl";
const INBOX_ADDR = "hello@womensmeetupsinamsterdam.com";
const C = { wine: "#5A0F14", pink: "#F3A9B8", cream: "#F6EEE3", paper: "#FCF8F1", ink: "#3A1A1C", tomato: "#E4472F", soft: "#7a5a5c" };
const font = "font-family:Georgia,'Times New Roman',serif";
const sans = "font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

export type MailData = {
  name: string;
  date: string; // ISO start
  end?: string;
  cafe?: string;
  address?: string;
  mapsUrl?: string;
  tableLang?: string;
  token?: string; // signup id, used for review links
  whatsapp?: boolean;
  quiz?: (number | null)[] | null;
  eventId?: string;
  window?: [string, string]; // several tables: starts between these times, own time per table follows 2 days before
};

/** Signature block, also used as the Gmail signature for hello@. */
export function signature(lang: Lang = "nl") {
  const role = lang === "nl" ? "Founder &amp; host" : "Founder &amp; host";
  return `<table cellpadding="0" cellspacing="0" role="presentation" style="margin-top:8px">
<tr><td style="vertical-align:middle;padding-right:12px"><img src="${MAIL_BASE}/mail/boanna.jpg" width="60" height="60" alt="Boanna" style="display:block;border-radius:50%;object-fit:cover"></td>
<td style="vertical-align:middle">
<img src="${MAIL_BASE}/mail/handtekening.png" width="150" height="50" alt="Boanna" style="display:block;margin:0 0 2px -4px">
<div style="${sans};font-size:13px;color:${C.soft}">${role} · Women's Meetups in Amsterdam</div>
<div style="${sans};font-size:12.5px;line-height:1.5;margin-top:4px;white-space:nowrap"><a href="https://womensmeetupsinamsterdam.com" style="color:${C.tomato};text-decoration:none">womensmeetupsinamsterdam.com</a></div>
<div style="${sans};font-size:12.5px;line-height:1.5;white-space:nowrap"><a href="https://www.instagram.com/womensmeetupsinamsterdam" style="color:${C.tomato};text-decoration:none">@womensmeetupsinamsterdam</a></div>
<div style="${sans};font-size:13px;margin-top:2px;color:${C.soft}">Love to be in touch! <a href="https://www.instagram.com/boannap" style="color:${C.tomato};text-decoration:none">@boannap</a></div>
</td></tr></table>`;
}

/** Personal greeting: the first name she typed in the form, neatly capitalised ("sanne de vries" -> "Sanne"). */
export const firstName = (n: string) => { const w = (n || "").trim().split(/\s+/)[0] || ""; return w ? w[0].toLocaleUpperCase("nl") + w.slice(1) : ""; };

const fmt = (iso: string, lang: Lang, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", { timeZone: "Europe/Amsterdam", ...o }).format(new Date(iso));
const day = (iso: string, lang: Lang) => fmt(iso, lang, { weekday: "long", day: "numeric", month: "long" });
const time = (iso: string, lang: Lang) => fmt(iso, lang, { hour: "2-digit", minute: "2-digit" });
/** Start time for mails before the tables are set: one time, or a window when there are several tables. */
const when = (d: MailData, lang: Lang) => d.window ? (lang === "nl" ? `start tussen ${d.window[0]} en ${d.window[1]} (je precieze tijd krijg je 2 dagen van tevoren)` : `starting between ${d.window[0]} and ${d.window[1]} (your exact time follows 2 days before)`) : time(d.date, lang);

const ig = (lang: Lang) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${C.wine};border-radius:16px;margin:22px 0 4px"><tr><td style="padding:20px 22px" align="center">
<div style="${font};font-size:22px;font-weight:700;color:${C.pink};margin-bottom:6px">${lang === "nl" ? "Volg ons op Instagram" : "Follow us on Instagram"}</div>
<div style="${sans};font-size:14px;line-height:1.45;color:${C.cream};margin-bottom:14px">${lang === "nl" ? "Zie nieuwe vriendschappen ontstaan ✨" : "See new friendships happen ✨"}</div>
<a href="https://www.instagram.com/womensmeetupsinamsterdam" style="display:inline-block;background:${C.pink};color:${C.wine};${sans};font-weight:700;font-size:13px;text-decoration:none;padding:11px 14px;border-radius:999px;word-break:break-all">@womensmeetupsinamsterdam</a>
</td></tr></table>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#FBEFF2;border-radius:16px;margin:12px 0 4px"><tr><td style="padding:20px 22px" align="center">
<div style="${font};font-size:22px;font-weight:700;color:${C.wine};margin-bottom:6px">${lang === "nl" ? "Join onze community 💛" : "Join our community 💛"}</div>
<div style="${sans};font-size:14px;line-height:1.45;color:${C.ink};margin-bottom:14px">${lang === "nl" ? "Als eerste nieuwe data, afspreken met andere meiden, housing en offerings." : "New dates first, meet other girls, housing and offerings."}</div>
<a href="https://chat.whatsapp.com/I1XQBnyLXjt6QEUGwdTQez" style="display:inline-block;background:${C.wine};color:${C.cream};${sans};font-weight:700;font-size:13px;text-decoration:none;padding:11px 16px;border-radius:999px;margin:3px">WhatsApp-community</a>
<a href="https://www.facebook.com/groups/womensmeetupsamsterdam" style="display:inline-block;background:${C.pink};color:${C.wine};${sans};font-weight:700;font-size:13px;text-decoration:none;padding:11px 16px;border-radius:999px;margin:3px">Facebook-community</a>
</td></tr></table>`;

function layout(lang: Lang, preheader: string, body: string, withIg = true, m = "mail", c?: string) {
  return trackLinks(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:${C.cream}">
<div style="display:none;max-height:0;overflow:hidden">${preheader}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${C.cream}"><tr><td align="center" style="padding:28px 14px">
<table width="560" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;width:100%">
<tr><td align="center" style="padding-bottom:18px"><img src="${MAIL_BASE}/mail/logo.png" width="84" height="84" alt="Women's Meetups in Amsterdam" style="display:block;border-radius:50%"></td></tr>
<tr><td style="background:${C.paper};border-radius:22px;padding:30px 22px;${sans};font-size:16px;line-height:1.6;color:${C.ink}">
${body}
<div style="height:1px;background:#ead9cc;margin:28px 0 18px"></div>
${signature(lang)}
${withIg ? ig(lang) : ""}
</td></tr>
<tr><td align="center" style="${sans};font-size:12px;color:${C.soft};padding:18px 10px">${lang === "nl" ? "Je krijgt deze mail omdat je je hebt aangemeld bij Women's Meetups in Amsterdam." : "You're getting this e-mail because you signed up with Women's Meetups in Amsterdam."}</td></tr>
</table></td></tr></table></body></html>`, lang, m, c);
}

const h1 = (t: string) => `<h1 style="${font};font-size:30px;line-height:1.1;color:${C.wine};margin:0 0 16px">${t}</h1>`;
const p = (t: string) => `<p style="margin:0 0 14px">${t}</p>`;
const btn = (href: string, t: string) => `<a href="${href}" style="display:inline-block;background:${C.wine};color:${C.pink};${sans};font-weight:700;font-size:16px;text-decoration:none;padding:13px 26px;border-radius:999px">${t}</a>`;
/** The one big, clear button to the next open table, with the date in it (opens the form with that date picked). */
const tableBtn = (href: string, lang: Lang, iso: string) => {
  const nl = lang === "nl";
  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:8px 0 18px"><tr><td align="center" style="background:${C.wine};border-radius:18px">
<a href="${href}" style="display:block;padding:16px 14px 15px;text-decoration:none;text-align:center;color:${C.pink};${sans}">
<span style="display:block;font-size:20px;font-weight:700;line-height:1.2;color:${C.pink}">${nl ? "Kies je tafel" : "Grab your seat"}&nbsp;&rarr;</span>
<span style="display:block;margin-top:4px;font-size:14px;line-height:1.3;color:${C.cream};white-space:nowrap">${nl ? "op" : "for"} ${shortDay(iso, nl)}</span>
</a></td></tr></table>`;
};
const card = (rows: [string, string][]) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${C.cream};border-radius:16px;margin:6px 0 18px"><tr><td style="padding:18px 20px">${rows.map(([k, v]) => `<div style="margin:4px 0"><span style="display:inline-block;width:26px">${k}</span>${v}</div>`).join("")}</td></tr></table>`;
const promo = (lang: Lang) => `<div style="display:inline-block;background:${C.pink};color:${C.wine};border:2px dashed rgba(90,15,20,.35);border-radius:6px;padding:8px 16px;${sans};font-size:14px;font-weight:700;margin:2px 0 16px">☕ ${lang === "nl" ? "Je eerste koffietje krijg je van ons!" : "Your first coffee is included"}</div>`;

/** 1. Right after payment + sign-up (text approved by Boanna, 18 Nov). */

const cal = (lang: Lang, eventId?: string) => {
  const l = eventId ? calLinks(eventId, lang) : null;
  if (!l) return "";
  const b = (href: string, t: string) => `<a href="${href}" style="display:inline-block;margin:4px 6px 4px 0;background:#fff;color:${C.wine};border:1.5px solid ${C.wine};border-radius:999px;padding:8px 14px;${sans};font-size:14px;font-weight:700;text-decoration:none">${t}</a>`;
  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${C.cream};border-radius:16px;margin:4px 0 18px"><tr><td style="padding:16px 20px">
<div style="${sans};font-weight:700;color:${C.wine};margin-bottom:6px">📅 ${lang === "nl" ? "Zet het in je agenda" : "Add it to your calendar"}</div>
<div style="font-size:14px;color:${C.soft};margin-bottom:6px">${lang === "nl" ? "Met alle info erin: hoe het werkt, waar je heen moet en hoe je ons bereikt." : "With all the info inside: how it works, where to go and how to reach us."}</div>
${b(l.google, "Google")}${b(l.apple, "Apple / iPhone")}${b(l.outlook, "Outlook")}</td></tr></table>`;
};
const LET: Record<Lang, Record<string, string>> = {
  nl: { E: "Extravert", I: "Introvert", N: "Intuïtief", S: "Praktisch", F: "Gevoel", T: "Denker", P: "Spontaan", J: "Planner" },
  en: { E: "Extravert", I: "Introvert", N: "Intuitive", S: "Practical", F: "Feeling", T: "Thinker", P: "Spontaneous", J: "Planner" },
};
/** Small recap of her quiz result: a little badge with the 4-letter code, one line, and four mini bars. Empty when the quiz is missing. */
function vibe(lang: Lang, quiz?: (number | null)[] | null) {
  const t = Array.isArray(quiz) ? quizTraits(quiz) : null;
  if (!t) return "";
  const L = LET[lang];
  const pairs: [string, string][] = [["E", "I"], ["N", "S"], ["F", "T"], ["P", "J"]];
  const bars = pairs.map(([a, b], k) => {
    const v = t.pct[k], win = v >= 50 ? a : b, w = v >= 50 ? v : 100 - v;
    return `<tr><td style="${sans};font-size:12px;color:${C.soft};padding:2px 8px 2px 0;white-space:nowrap">${L[win]}</td>
<td width="100%" style="padding:2px 0"><div style="background:#ead9cc;border-radius:99px;height:6px"><div style="background:${C.wine};border-radius:99px;height:6px;width:${w}%"></div></div></td></tr>`;
  }).join("");
  const line = lang === "nl"
    ? `Uit jouw quiz kwam <b>${t.code}</b>. Daarmee koppelen we je aan een tafel van zes meiden die bij elkaar passen.`
    : `Your quiz result is <b>${t.code}</b>. We use it to match you at a table of six girls who fit together.`;
  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #ead9cc;border-radius:14px;margin:0 0 6px"><tr>
<td width="64" style="padding:14px 0 14px 14px;vertical-align:top"><div style="width:56px;height:56px;line-height:56px;border-radius:50%;background:${C.wine};color:${C.pink};text-align:center;${sans};font-size:15px;font-weight:700;letter-spacing:1px">${t.code}</div></td>
<td style="padding:12px 14px;vertical-align:top"><div style="${sans};font-size:14px;line-height:1.45;color:${C.ink};margin-bottom:6px">${line}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation">${bars}</table></td></tr></table>
<div style="${sans};font-size:12px;font-style:italic;color:${C.soft};margin:0 0 16px 4px">${lang === "nl" ? "Een eerste indruk van dit moment, geen hokje." : "A first impression of right now, not a box."}</div>`;
}

export function mailConfirm(lang: Lang, d: MailData) {
  const nl = lang === "nl";
  const subject = nl ? "Je stoel staat klaar ☕" : "Your seat is saved ☕";
  const body = nl
    ? h1(`Hoi ${firstName(d.name)},`) + p("Wat leuk dat je erbij wilt zijn! Je aanmelding is binnen.") + card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["📍", "Het café verklappen we twee dagen van tevoren"]]) + cal(lang, d.eventId) +
      p("<b>Dit gebeurt er nu:</b>") + `<ul style="margin:0 0 14px;padding-left:20px"><li>We matchen zes meiden die bij elkaar passen aan één tafel.</li><li>Twee dagen van tevoren krijg je een mail${d.whatsapp ? " en een WhatsAppje" : ""} met het café en de tijd.</li><li>Een host heet iedereen welkom en brengt het gesprek op gang met de vragenkaartjes, dus niemand hoeft de stilte te vullen.</li></ul>` +
      vibe(lang, d.quiz) + promo(lang) + p(`Zodat iedereen zich welkom voelt, hebben we een paar <a href="https://womensmeetupsinamsterdam.nl/huisregels" style="color:${C.tomato}">huisregels</a> voor aan tafel. Lees ze vast even. Onze <a href="https://womensmeetupsinamsterdam.nl/privacy#cancellation" style="color:${C.tomato}">voorwaarden</a> vind je hier.`) + p("Vragen? Beantwoord gewoon deze mail.") + p("Tot snel aan tafel,")
    : h1(`Hi ${firstName(d.name)},`) + p("So happy you want to join! We've got your sign-up.") + card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["📍", "We'll reveal the café two days before"]]) + cal(lang, d.eventId) +
      p("<b>Here's what happens next:</b>") + `<ul style="margin:0 0 14px;padding-left:20px"><li>We match six girls who'll click at one table.</li><li>Two days before, you'll get an e-mail${d.whatsapp ? " and a WhatsApp" : ""} with the café and the time.</li><li>A host welcomes everyone and gets the conversation going with the question cards, so nobody has to fill the silence.</li></ul>` +
      vibe(lang, d.quiz) + promo(lang) + p(`So everyone feels welcome, we have a few <a href="https://womensmeetupsinamsterdam.com/guidelines" style="color:${C.tomato}">table guidelines</a>. Have a quick read before you come. Our <a href="https://womensmeetupsinamsterdam.com/privacy#cancellation" style="color:${C.tomato}">terms</a> are here.`) + p("Questions? Just reply to this e-mail.") + p("See you at the table,");
  return { subject, html: layout(lang, nl ? "Je aanmelding is binnen. Dit gebeurt er nu." : "We've got your sign-up. Here's what happens next.", body, true, "confirm") };
}

/** One week before: a warm reminder, the table is being set up. */
export function mailReminder(lang: Lang, d: MailData) {
  const nl = lang === "nl";
  const subject = nl ? "Nog één weekje! ☕" : "One more week! ☕";
  const body = nl
    ? h1(`Nog één weekje, ${firstName(d.name)}!`) + p("Over een week is het zover. De meiden aan jouw tafel kijken er al naar uit om je te ontmoeten!") +
      card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["📍", "Het café hoor je twee dagen van tevoren"]]) + cal(lang, d.eventId) +
      p("Wij zijn druk bezig met een mooie tafel voor jullie: we matchen de groep, kiezen een gezellig café en leggen de vragenkaartjes alvast klaar.") +
      p("Kun je toch niet? Laat het ons zo snel mogelijk weten, dan geven we je plek aan iemand van de wachtlijst.") + p("Tot volgende week,")
    : h1(`One more week, ${firstName(d.name)}!`) + p("Next week is the day. The girls at your table can't wait to meet you!") +
      card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["📍", "You'll hear the café two days before"]]) + cal(lang, d.eventId) +
      p("We're busy setting up a lovely table for you: matching the group, picking a cosy café and laying out the question cards.") +
      p("Can't make it after all? Let us know as soon as you can, so we can give your seat to someone on the waitlist.") + p("See you next week,");
  return { subject, html: layout(lang, nl ? "Over een week zit je aan tafel." : "Next week you'll be at the table.", body, true, "reminder") };
}

/** 2. Two days before: the café is revealed. */
export function mailDetails(lang: Lang, d: MailData) {
  const nl = lang === "nl";
  const subject = nl ? `Je tafel staat klaar: ${d.cafe} 📍` : `Your table is ready: ${d.cafe} 📍`;
  const rows: [string, string][] = [
    ["📅", `<b>${day(d.date, lang)}</b>`],
    ["🕑", `${time(d.date, lang)}${d.end ? ` - ${time(d.end, lang)}` : ""}`],
    ["📍", `<b>${d.cafe}</b><br>${d.address}`],
    ...(d.tableLang ? [["💬", nl ? `Tafel in het ${d.tableLang}` : `Table in ${d.tableLang}`]] as [string, string][] : []),
  ];
  const body = nl
    ? h1(`Nog twee nachtjes slapen, ${firstName(d.name)}!`) + p("Je tafel is gematcht en we hebben een gezellig plekje voor jullie gevonden. Hier zijn de details:") + card(rows) +
      `<p style="margin:0 0 20px">${btn(d.mapsUrl || "#", "Route in Google Maps →")}</p>` + cal(lang, d.eventId) +
      p("<b>Goed om te weten</b>") + `<ul style="margin:0 0 14px;padding-left:20px"><li>Vraag bij binnenkomst naar de tafel van <b>Women's Meetups</b>, of zoek de gesprekskaartjes op tafel.</li><li>Je eerste koffietje krijg je van ons! Bestel er lekker een ontbijtje of bananenbrood bij! Wat je verder bestelt, reken je zelf af.</li><li>Kun je toch niet? Laat het ons vandaag nog weten, dan geven we je plek aan iemand van de wachtlijst.</li></ul>` +
      p("We hebben er zin in!")
    : h1(`Two more sleeps, ${firstName(d.name)}!`) + p("Your table is matched and we found a cosy spot for you. Here are the details:") + card(rows) +
      `<p style="margin:0 0 20px">${btn(d.mapsUrl || "#", "Directions in Google Maps →")}</p>` + cal(lang, d.eventId) +
      p("<b>Good to know</b>") + `<ul style="margin:0 0 14px;padding-left:20px"><li>Ask for the <b>Women's Meetups</b> table when you walk in, or look for the conversation cards.</li><li>Your first coffee is included. Treat yourself to some breakfast or banana bread too! Anything else you order, you pay at the café.</li><li>Can't make it after all? Let us know today, so we can give your seat to someone on the waitlist.</li></ul>` +
      p("We can't wait!");
  return { subject, html: layout(lang, nl ? `${d.cafe}, ${time(d.date, lang)}. Alles wat je moet weten.` : `${d.cafe}, ${time(d.date, lang)}. Everything you need to know.`, body, true, "details") };
}

/** 3. The morning itself, around 09:00. */
export function mailMorning(lang: Lang, d: MailData) {
  const nl = lang === "nl";
  const subject = nl ? "Vandaag is het zover ☀️" : "Today's the day ☀️";
  const body = nl
    ? h1(`Goedemorgen ${firstName(d.name)}! ☀️`) + p(`Vandaag om <b>${time(d.date, lang)}</b> zit je met zes meiden aan tafel bij <b>${d.cafe}</b>.`) + card([["📍", `${d.cafe}, ${d.address}`], ["☕", "Je eerste koffietje krijg je van ons"], ["🥐", "Bestel er lekker een ontbijtje of bananenbrood bij"]]) +
      `<p style="margin:0 0 20px">${btn(d.mapsUrl || "#", "Route →")}</p>` + cal(lang, d.eventId) + p("Kom gewoon zoals je bent. Wij nemen de vragen mee, jij jezelf.") + p("Tot straks,")
    : h1(`Good morning ${firstName(d.name)}! ☀️`) + p(`Today at <b>${time(d.date, lang)}</b> you'll sit down at a table of six at <b>${d.cafe}</b>.`) + card([["📍", `${d.cafe}, ${d.address}`], ["☕", "Your first coffee is included"], ["🥐", "Treat yourself to breakfast or banana bread"]]) +
      `<p style="margin:0 0 20px">${btn(d.mapsUrl || "#", "Directions →")}</p>` + cal(lang, d.eventId) + p("Just come as you are. We bring the questions, you bring yourself.") + p("See you soon,");
  return { subject, html: layout(lang, nl ? `Vandaag ${time(d.date, lang)} bij ${d.cafe}.` : `Today ${time(d.date, lang)} at ${d.cafe}.`, body, true, "morning") };
}

/** 4. The day after: one-tap review poll inside the e-mail. Every option is a link that saves the answer. */
/** Waitlist: confirmation (no payment yet), a seat opened up, and no seat after all. */
export function mailWaitlist(lang: Lang, d: MailData) {
  const nl = lang === "nl";
  const subject = nl ? "Je staat op de wachtlijst ⏳" : "You're on the waitlist ⏳";
  const body = nl
    ? h1(`Hoi ${firstName(d.name)},`) + p("Deze meetup zit vol, maar je staat nu op de wachtlijst.") + card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["💳", "Je betaalt nu nog niets"]]) +
      p("Zegt iemand af, dan mail ik je meteen. Wie het eerst reageert, krijgt de plek. Uiterlijk twee dagen van tevoren hoor je in ieder geval of het gelukt is.") + p("Vragen? Beantwoord gewoon deze mail.") + p("Duimen maar,")
    : h1(`Hi ${firstName(d.name)},`) + p("This meetup is full, but you're now on the waitlist.") + card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["💳", "You don't pay anything yet"]]) +
      p("If someone cancels, I'll e-mail you right away. First to reply gets the seat. Either way, you'll hear from me at least two days before.") + p("Questions? Just reply to this e-mail.") + p("Fingers crossed,");
  return { subject, html: layout(lang, nl ? "Je staat op de wachtlijst. Je betaalt nu nog niets." : "You're on the waitlist. No payment yet.", body, true, "waitlist") };
}

export function mailSpotOpen(lang: Lang, d: MailData & { payUrl?: string }) {
  const nl = lang === "nl";
  const subject = nl ? "Er is een plekje vrij! ☕" : "A seat just opened up! ☕";
  const body = nl
    ? h1(`Goed nieuws, ${firstName(d.name)}!`) + p("Er is een plekje vrijgekomen aan tafel.") + card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["☕", "Je eerste koffietje krijg je van ons"]]) +
      `<p style="margin:22px 0 14px">${btn(d.payUrl || "#", "Pak mijn stoel →")}</p>` + p("De plek houden we 24 uur voor je vast. Daarna gaat hij naar de volgende op de wachtlijst.") + p("Tot snel aan tafel,")
    : h1(`Good news, ${firstName(d.name)}!`) + p("A seat just opened up at the table.") + card([["📅", `<b>${day(d.date, lang)}</b>, ${when(d, lang)}`], ["☕", "First coffee included"]]) +
      `<p style="margin:22px 0 14px">${btn(d.payUrl || "#", "Claim my seat →")}</p>` + p("We'll hold it for you for 24 hours. After that it goes to the next person on the waitlist.") + p("See you at the table,");
  return { subject, html: layout(lang, nl ? "Er is een plekje vrijgekomen. Je hebt 24 uur." : "A seat opened up. You have 24 hours.", body, true, "seatoffer") };
}

export function mailNoSpot(lang: Lang, d: MailData) {
  const nl = lang === "nl";
  const subject = nl ? "Helaas, deze keer geen plekje" : "No seat this time, sorry";
  const body = nl
    ? h1(`Hoi ${firstName(d.name)},`) + p(`Helaas is er voor ${day(d.date, lang)} geen plekje vrijgekomen. Je hebt niets betaald, dus je hoeft verder niets te doen.`) +
      p("Zodra de nieuwe data online staan, hoor jij het als eerste. Nog voordat ze op Instagram staan.") + `<p style="margin:22px 0 14px">${btn(`${MAIL_BASE}/#meetups`, "Bekijk de volgende tafels →")}</p>` + p("Liefs,")
    : h1(`Hi ${firstName(d.name)},`) + p(`Unfortunately no seat opened up for ${day(d.date, lang)}. You haven't paid anything, so there's nothing you need to do.`) +
      p("As soon as new dates are online, you'll be the first to know. Even before they're on Instagram.") + `<p style="margin:22px 0 14px">${btn(`${MAIL_BASE}/#meetups`, "See the next tables →")}</p>` + p("Love,");
  return { subject, html: layout(lang, nl ? "Deze keer geen plek. Bij nieuwe data hoor jij het als eerste." : "No seat this time. You'll hear about new dates first.", body, true, "nospot") };
}

export function mailPartner(lang: Lang, name = "") {
  const m = partnerMail(lang, name);
  const body = h1(m.hi) + p(m.intro) + p(`<b>${m.packs_t}</b>`) + `<ul style="margin:0 0 14px;padding-left:20px">${m.packs.map((x) => `<li>${x}</li>`).join("")}</ul>` +
    p(m.coffee) + card([["📊", `<b>${m.indic_t}:</b> ${m.indic}`]]) + p(m.bonus) + `<p style="margin:0 0 14px;font-size:13px;color:#8a6f6f">${m.disc}</p>` + p(m.next) + p(m.bye);
  return { subject: m.subject, html: layout(lang, m.intro, body, false) };
}

/** Button to the private photo upload page (review mail). */
const photos = (lang: Lang, token = "") => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${C.cream};border-radius:16px;margin:20px 0 4px"><tr><td style="padding:18px 20px">
<p style="margin:0 0 6px;font-weight:700;color:${C.wine}">${lang === "nl" ? "Leuke foto's of filmpjes gemaakt? 📸" : "Took some nice photos or videos? 📸"}</p>
<p style="margin:0 0 12px">${lang === "nl" ? "Zet ze in ons fotomapje, zoveel als je wilt en in volle kwaliteit. Alleen ik zie ze, en jij kiest of ze op Instagram mogen." : "Drop them in our photo folder, as many as you like and in full quality. Only I can see them, and you choose if they may go on Instagram."}</p>
<a href="${MAIL_BASE}/photos?r=${encodeURIComponent(token)}&l=${lang}" style="display:inline-block;background:${C.wine};color:${C.pink};border-radius:999px;padding:10px 18px;${sans};font-weight:700;text-decoration:none">${lang === "nl" ? "Deel je foto's →" : "Share your photos →"}</a>
</td></tr></table>`;

export function mailReview(lang: Lang, d: MailData) {
  const nl = lang === "nl";
  const u = (q: string, v: string | number) => `${MAIL_BASE}/api/review?r=${encodeURIComponent(d.token || "")}&q=${q}&v=${v}&l=${lang}`;
  const chip = (href: string, t: string) => `<a href="${href}" style="display:inline-block;margin:0 6px 8px 0;background:#fff;border:2px solid #e3d3c6;border-radius:999px;padding:8px 14px;color:${C.wine};${sans};font-size:15px;font-weight:600;text-decoration:none">${t}</a>`;
  const hearts = [1, 2, 3, 4, 5].map((n) => `<a href="${u("rating", n)}" style="display:inline-block;width:48px;height:48px;line-height:48px;text-align:center;margin:0 4px 6px 0;border-radius:50%;background:${C.cream};color:${C.wine};font-size:20px;font-weight:700;text-decoration:none;${sans}">${n}</a>`).join("");
  const q = (t: string) => `<p style="margin:18px 0 8px;font-weight:700;color:${C.wine}">${t}</p>`;
  const body = nl
    ? h1(`Dankjewel voor gisteren, ${firstName(d.name)} 🤍`) + p("Wat was het fijn om jullie aan tafel te hebben. Heb je 20 seconden? Tik gewoon je antwoord aan, dat is alles.") +
      q("Hoe was je meetup? (1 = mwah, 5 = top)") + `<div>${hearts}</div>` +
      q("Klikte het met je tafel?") + chip(u("match", 3), "😍 Helemaal") + chip(u("match", 2), "🙂 Best wel") + chip(u("match", 1), "😕 Niet echt") +
      q("Kom je nog een keer?") + chip(u("again", "yes"), "Zeker weten") + chip(u("again", "maybe"), "Misschien") + chip(u("again", "no"), "Nee") +
      q("Wat vond je het leukst?") + chip(u("best", "people"), "De meiden") + chip(u("best", "cards"), "De kaartjes") + chip(u("best", "cafe"), "Het café") + chip(u("best", "vibe"), "De sfeer") +
      p("<b>Nog iets kwijt?</b> Klik gewoon op beantwoorden en typ je zinnetje. Ik lees alles zelf.") +
      `<p style="margin:0 0 14px;font-size:13px;color:#8a6f6f">Mag je zinnetje op de website? <a href="${MAIL_BASE}/review?r=${encodeURIComponent(d.token || "")}&l=${lang}" style="color:#8a6f6f">Schrijf het dan hier</a>.</p>` +
      photos("nl", d.token) + `<div style="margin:20px 0;padding:16px 18px;border:2px dashed #F3A9B8;border-radius:16px"><p style="margin:0 0 8px;font-weight:700;color:${C.wine}">Tot 15% korting: vertel het aan 1 of 2 nieuwe vriendinnen 👯</p><p style="margin:0 0 12px">Met 1 vriendin krijgen jullie allebei 10% korting, met 2 vriendinnen jullie alle drie 15%. Je link is 2 maanden geldig en werkt één keer.</p><a href="${MAIL_BASE}/?ref=${encodeURIComponent(d.token || "")}#join" style="display:inline-block;background:${C.wine};color:#F6EEE3;border-radius:999px;padding:10px 18px;${sans};font-weight:700;text-decoration:none">Pak je korting</a></div>` +
      p("Liefs,")
    : h1(`Thank you for yesterday, ${firstName(d.name)} 🤍`) + p("It was so lovely having you at the table. Got 20 seconds? Just tap your answer, that's it.") +
      q("How was your meetup? (1 = meh, 5 = loved it)") + `<div>${hearts}</div>` +
      q("Did you click with your table?") + chip(u("match", 3), "😍 Totally") + chip(u("match", 2), "🙂 Kind of") + chip(u("match", 1), "😕 Not really") +
      q("Would you come again?") + chip(u("again", "yes"), "Definitely") + chip(u("again", "maybe"), "Maybe") + chip(u("again", "no"), "No") +
      q("What did you love most?") + chip(u("best", "people"), "The girls") + chip(u("best", "cards"), "The cards") + chip(u("best", "cafe"), "The café") + chip(u("best", "vibe"), "The vibe") +
      p("<b>Anything else?</b> Just hit reply and type your sentence. I read every one myself.") +
      `<p style="margin:0 0 14px;font-size:13px;color:#8a6f6f">Okay to share it on the website? <a href="${MAIL_BASE}/review?r=${encodeURIComponent(d.token || "")}&l=${lang}" style="color:#8a6f6f">Write it here instead</a>.</p>` +
      photos("en", d.token) + `<div style="margin:20px 0;padding:16px 18px;border:2px dashed #F3A9B8;border-radius:16px"><p style="margin:0 0 8px;font-weight:700;color:${C.wine}">Up to 15% off: tell 1 or 2 new friends 👯</p><p style="margin:0 0 12px">With 1 friend you both get 10% off, with 2 friends all three of you get 15%. Your link is valid for 2 months and works once.</p><a href="https://womensmeetupsinamsterdam.com/?ref=${encodeURIComponent(d.token || "")}#join" style="display:inline-block;background:${C.wine};color:#F6EEE3;border-radius:999px;padding:10px 18px;${sans};font-weight:700;text-decoration:none">Get your discount</a></div>` + p("Love,");
  return { subject: nl ? "Hoe was het? (20 seconden) 🤍" : "How was it? (20 seconds) 🤍", html: layout(lang, nl ? "Tik je antwoord aan, meer hoeft niet." : "Just tap your answer, that's all.", body, true, "review") };
}

// Click tracking: links to our own /go/<dest> (logs the click, then redirects). Own domain keeps spam filters happy.
const GO: [RegExp, string][] = [
  [/https:\/\/www\.instagram\.com\/womensmeetupsinamsterdam/g, "instagram"],
  [/https:\/\/www\.instagram\.com\/boannap/g, "founder"],
  [/https:\/\/chat\.whatsapp\.com\/I1XQBnyLXjt6QEUGwdTQez/g, "whatsapp"],
  [/https:\/\/www\.facebook\.com\/groups\/womensmeetupsamsterdam/g, "community"],
];
export function trackLinks(html: string, lang: Lang, m: string, c?: string) {
  const base = lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com";
  const q = `?m=${encodeURIComponent(m)}${c ? `&c=${encodeURIComponent(c)}` : ""}`;
  for (const [re, d] of GO) html = html.replace(re, `${base}/go/${d}${q}`);
  return html;
}

// One-off: thank-you mail with a 10% code for the 20 Dec waitlist (sent manually, after Boanna's OK).
// Weekly newsletter "Sunday Sips" (sent only after Boanna approves each issue).
export type Collab = { until: string; name: string; img: string; href: string; kicker: Record<Lang, string>; text: Record<Lang, string>; deal: Record<Lang, string>; dealSub: Record<Lang, string>; code: string; note: Record<Lang, string>; cta: Record<Lang, string> };
/** Current collab, shown automatically in Sunday Sips until `until` (unless an issue sets its own collab or collab: null). */
export const COLLABS: Collab[] = [{
  until: "2026-12-26T00:00:00+01:00", name: "Anne Thaléa", img: "https://womensmeetupsinamsterdam.nl/mail/img/collab-annethalea-2026-12", href: "https://annethalea.com",
  kicker: { nl: "een klein cadeautje voor jullie", en: "a little gift for you" },
  text: {
    nl: "Nieuwe sieraden van <b>Anne Thaléa</b>, gemaakt door twee vriendinnen uit Amsterdam die wij kennen. Van stainless steel met een gouden laagje: ze verkleuren niet bij zwemmen of douchen, dus je kunt ze echt altijd omhouden, girls ✨",
    en: "New jewellery by <b>Anne Thaléa</b>, made by two friends from Amsterdam we know. Stainless steel with a gold coating: it doesn't discolour when you swim or shower, so you can really keep it on all the time, girls ✨",
  },
  deal: { nl: "20% korting", en: "20% off" }, dealSub: { nl: "MET DE CODE", en: "WITH THE CODE" }, code: "XMAS20",
  note: { nl: "Geldig tot en met kerst", en: "Valid until Christmas" }, cta: { nl: "Bekijk de sieraden", en: "Shop the jewellery" },
}, {
  // Temporary offer, no end date yet: Boanna will say when it stops.
  until: "2099-12-31T00:00:00+01:00", name: "CycleChef", img: "https://womensmeetupsinamsterdam.nl/mail/news/collab-cyclechef.jpg", href: "https://apps.apple.com/redeem?ctx=offercodes&id=6824001038&code=MEETUP",
  kicker: { nl: "een cadeautje voor jullie", en: "a gift for you" },
  text: {
    nl: "De ene week heb je overal trek in, de andere week zit je vol energie? Dat is je cyclus. <b>CycleChef</b> vertelt je wat je in elke fase het beste kunt eten, plant je maaltijden voor de week met één tik en geeft een score aan elke maaltijd die je scant.",
    en: "One week you're craving everything, the next you're full of energy? That's your cycle. <b>CycleChef</b> tells you what to eat in every phase, plans your meals for the week in one tap and scores every meal you scan.",
  },
  deal: { nl: "2 weken gratis", en: "2 weeks free" }, dealSub: { nl: "MET DE CODE", en: "WITH THE CODE" }, code: "MEETUP",
  note: { nl: "Tijdelijke actie. Daarna €49,99 per jaar, tenzij je opzegt. Alleen voor iPhone.", en: "Limited-time offer. Then €49.99 a year unless you cancel. iPhone only." }, cta: { nl: "Probeer CycleChef", en: "Try CycleChef" },
}];
export const activeCollab = (at = new Date()) => COLLABS.find((c) => new Date(c.until) > at) ?? null;
export const activeCollabs = (at = new Date()) => COLLABS.filter((c) => new Date(c.until) > at);

export type NewsletterIssue = {
  title: string; intro: string; hero?: string;
  tables: { date: string; note: string }[]; tablesCta: string;
  update?: string; // table news: waitlist started, a table is full, new date...
  tablePhoto?: string; // real photo from a recent meetup, shown in the table news
  reviews?: { text: string; name: string }[]; // short quotes from guests (approved, quote_ok)
  tip: { title: string; text: string; img?: string };
  tips?: { title: string; text: string; img?: string; href?: string }[]; // extra Amsterdam tips (most valued)
  collab?: Collab | null; // a partner we love, with a discount code (null = no collab this week)
  fact?: string;
  question: string; quote?: { text: string; who: string };
  me?: { text: string; photo?: string; video?: string };   // small note from Boanna at the bottom. A still from a video only together with `video` (the link to that video); otherwise always her launch photo (public/mail/boanna-me.jpg, foto 33)
  feed?: { text: string; photos: string[] }; // @womensmeetupsinamsterdam
  extra?: string;
  reel?: { text: string; href: string }; // latest Instagram video to comment on
};
export function mailNewsletter(lang: Lang, d: { name?: string | null; base: string; unsub: string; issue: NewsletterIssue; issueId?: string; next?: NextTable | null }) {
  const nl = lang === "nl";
  const first = firstName(d.name || "");
  const i = d.issue;
  const next = d.next === undefined ? pickNextTable() : d.next;
  // Every link is counted (which link, which issue) via /go/link. No open-tracking pixel: privacy first.
  const cc = (d.issueId || "").slice(0, 8);
  const T = (href: string, l: string) => href.startsWith(d.unsub) || href === "#" ? href : `${d.base}/go/link?m=news&c=${cc}&l=${l}&u=${encodeURIComponent(href)}`;
  const sub = (t: string) => `<div style="${font};font-size:24px;font-weight:700;color:${C.wine};line-height:1.15;margin:24px 0 8px">${t}</div>`;
  const line = `<div style="text-align:center;margin:26px 0 4px;color:${C.pink};font-size:16px;letter-spacing:10px">✿ ☕ ✿</div>`;
  const card = (bg: string, inner: string) => `<div style="background:${bg};border-radius:20px;padding:18px 16px 8px;margin:10px 0 6px">${inner}</div>`;
  const grid = (photos: string[], href: string) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 12px"><tr>${photos.slice(0, 3).map((src) => `<td width="33%" style="padding:0 3px"><a href="${href}"><img src="${src}" width="160" alt="" style="display:block;width:100%;height:auto;border-radius:12px"></a></td>`).join("")}</tr></table>`;
  const igMe = "https://www.instagram.com/boannap", igWm = "https://www.instagram.com/womensmeetupsinamsterdam";
  const fb = `${d.base}/go/community?m=newsletter`, li = "https://www.linkedin.com/company/147034006/", tt = "https://www.tiktok.com/@womensmeetupsinamsterdam";
  const linkBtn = (href: string, t: string) => `<a href="${href}" style="display:inline-block;background:${C.pink};color:${C.wine};${sans};font-weight:700;font-size:14px;text-decoration:none;padding:9px 18px;border-radius:999px;margin:0 6px 6px 0">${t}</a>`;
  const body = [
    i.hero ? `<img src="${i.hero}" width="496" alt="" style="display:block;width:100%;height:auto;border-radius:18px;margin:0 0 18px">` : "",
    `<div style="${sans};font-size:13px;letter-spacing:3px;text-transform:uppercase;color:${C.tomato};font-weight:700;margin:0 0 6px">Sunday Sips ☕ <span style="color:${C.pink}">♥</span></div>`,
    h1(i.title),
    p(`${first ? (nl ? `Hoi ${first},` : `Hi ${first},`) + "<br>" : ""}${i.intro}`),
    // Right after the intro: one big button to the next open table, the date already picked in the form.
    next ? tableBtn(`${d.base}/go/book?m=news&c=${cc}&l=top&d=${next.id}`, lang, next.date) : "",
    card("#F9E3E8", `<div style="${font};font-size:24px;font-weight:700;color:${C.wine};line-height:1.15;margin:4px 0 10px">${nl ? "Nieuws van de tafels" : "News from the tables"}</div>`
      + (i.update ? p(i.update) : "")
      + (i.tablePhoto ? `<img src="${i.tablePhoto}" width="460" alt="" style="display:block;width:100%;height:auto;border-radius:14px;margin:4px 0 12px">` : "")
      + (i.reviews || []).map((r) => `<div style="background:#fff;border-radius:14px;padding:10px 14px;margin:0 0 8px;font-size:14px;line-height:1.45;color:${C.ink}"><span style="color:${C.tomato};letter-spacing:1px">★★★★★</span><br><i>“${r.text}”</i><br><b style="color:${C.wine};font-size:13px">${r.name}</b></div>`).join("")
      + `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:6px 0 4px">${i.tables.map((t) => `<tr><td style="padding:8px 6px 8px 0;border-top:1px solid #f1c6cf;font-weight:700;font-size:15px;color:${C.ink}">💌&nbsp;${t.date}</td><td align="right" style="padding:7px 0;border-top:1px solid #f1c6cf;white-space:nowrap">${t.note ? `<span style="display:inline-block;background:${C.wine};color:${C.pink};${sans};font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;white-space:nowrap">${t.note}</span>` : ""}</td></tr>`).join("")}</table>`
      + `<p style="margin:0 0 4px;font-size:13px;color:${C.soft}">${nl ? "Altijd op zondagochtend, start tussen 10:00 en 12:15 · €12,50 · eerste koffie van ons" : "Always on Sunday morning, starting between 10:00 and 12:15 · €12.50 · first coffee on us"}</p>`
      // With the big date button on top, this one is only for "another Sunday" (small, so the two never compete).
      + (next ? `<p style="margin:12px 0 12px"><a href="${d.base}/go/book?m=news&c=${cc}" style="color:${C.wine};font-weight:700;font-size:14px;text-decoration:none;border-bottom:2px solid ${C.pink}">${nl ? "Liever een andere zondag? Bekijk alle data" : "Rather another Sunday? See all dates"} &rarr;</a></p>`
        : `<p style="margin:14px 0 14px">${btn(`${d.base}/go/book?m=news&c=${cc}`, i.tablesCta)}</p>`)),
    line,
    `<div style="${sans};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.tomato};font-weight:700;margin:24px 0 0">${nl ? "Amsterdam-tips van de week 📍" : "Amsterdam tips of the week 📍"}</div>`,
    sub(i.tip.title),
    i.tip.img ? `<img src="${i.tip.img}" width="496" alt="" style="display:block;width:100%;height:auto;border-radius:16px;margin:0 0 12px">` : "",
    p(i.tip.text),
    (i.tips || []).map((t, n) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:14px 0 0;background:${C.cream};border-radius:16px"><tr>${t.img ? `<td width="38%" valign="top" style="padding:10px 0 10px 10px"><img src="${t.img}" width="180" alt="" style="display:block;width:100%;height:auto;border-radius:12px"></td>` : ""}<td valign="top" style="padding:12px 14px"><b style="color:${C.wine};font-size:16px">${t.title}</b><br><span style="font-size:14px;line-height:1.45">${t.text}</span>${t.href ? `<br><a href="${T(t.href, "tip" + (n + 2))}" style="color:${C.wine};font-weight:700;font-size:14px">${nl ? "Meer info" : "More info"} →</a>` : ""}</td></tr></table>`).join(""),
    (() => {
      const list = i.collab === undefined ? activeCollabs() : i.collab ? [i.collab] : [];
      const L = nl ? "nl" : "en";
      return list.map((co) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:22px 0 10px;background:${C.wine};border-radius:20px;overflow:hidden"><tr><td style="padding:0">
<a href="${T(co.href, "collab-img")}"><img src="${co.img}" width="560" alt="${co.name}" style="display:block;width:100%;height:auto;border:0"></a></td></tr>
<tr><td align="center" style="padding:22px 20px 24px;text-align:center">
<div style="font-family:'Snell Roundhand','Apple Chancery',cursive;font-size:24px;line-height:1.2;color:${C.pink}">${co.kicker[L]}</div>
<div style="${sans};font-size:14px;line-height:1.55;color:${C.cream};margin:10px 0 14px">${co.text[L]}</div>
<div style="${font};font-size:40px;line-height:1.05;color:${C.cream}">${co.deal[L]}</div>
<div style="${sans};font-size:10px;letter-spacing:4px;color:#E9C9CF;margin:8px 0 12px">${co.dealSub[L]}</div>
<div style="display:inline-block;border:1.5px dashed ${C.pink};padding:12px 28px;${sans};font-size:20px;letter-spacing:6px;color:${C.cream};white-space:nowrap">${co.code}</div>
<div style="${font};font-style:italic;font-size:14px;color:#E9C9CF;margin-top:12px">${co.note[L]}</div>
<a href="${T(co.href, "collab")}" style="display:inline-block;margin-top:16px;background:${C.pink};color:${C.wine};${sans};font-weight:700;font-size:14px;text-decoration:none;padding:11px 20px;border-radius:999px">${co.cta[L]} →</a>
</td></tr></table>`).join("");
    })(),
    i.fact ? `<div style="background:${C.cream};border-radius:16px;padding:14px 16px;margin:6px 0 8px"><b style="color:${C.wine}">${nl ? "Leuk feitje 💡" : "Fun fact 💡"}</b><br>${i.fact}</div>` : "",
    line,
    card(C.wine, `<div style="${sans};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.pink};margin:0 0 8px">${nl ? "Vraag van de week" : "Question of the week"}</div>` + `<p style="margin:0 0 10px;${font};font-size:23px;color:${C.paper};line-height:1.3">&ldquo;${i.question}&rdquo;</p>` + `<p style="margin:0 0 12px;font-size:13px;color:${C.pink}">${nl ? "Uit ons stapeltje gesprekskaartjes. Stel hem deze week eens aan een vriendin (of aan jezelf)." : "From our stack of conversation cards. Ask a friend this week (or yourself)."}</p>`),
    i.quote ? line + `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:12px 0 6px"><tr><td width="6" style="background:${C.pink};border-radius:6px">&nbsp;</td><td style="background:#FBEFF2;border-radius:0 16px 16px 0;padding:16px 18px"><div style="${sans};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.tomato};font-weight:700;margin:0 0 6px">${nl ? "Uit de community 💬" : "From the community 💬"}</div><div style="${font};font-size:19px;line-height:1.4;color:${C.wine};font-style:italic">&ldquo;${i.quote.text}&rdquo;</div><div style="font-size:13px;color:${C.soft};margin-top:8px">${i.quote.who}</div></td></tr></table>` : "",
    i.feed ? line + sub(nl ? "Nieuw op onze Instagram" : "New on our Instagram") + grid(i.feed.photos, T(igWm, "ig-photos")) + p(`${i.feed.text} <a href="${T(igWm, "ig-link")}" style="color:${C.wine};font-weight:700">@womensmeetupsinamsterdam</a>`) : "",
    line,
    sub(nl ? "Doe je mee? 💬" : "Join in 💬"),
    p(nl ? "We maken dit samen. Kies er eentje, het kost je een minuutje:" : "We make this together. Pick one, it takes a minute:"),
    `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 6px">${[
      ["🎬", i.reel?.text || (nl ? "Laat een reactie achter onder onze nieuwste video" : "Leave a comment on our latest video"), nl ? "Reageer op de video" : "Comment on the video", i.reel?.href || igWm],
      ["⭐", nl ? "Was je al aan tafel? Laat een review achter, daar helpen we andere meiden enorm mee" : "Have you been to a table? Leave a review, it helps other girls so much", nl ? "Schrijf een review" : "Write a review", `mailto:${INBOX_ADDR}?subject=${encodeURIComponent(nl ? "Mijn review" : "My review")}&body=${encodeURIComponent(nl ? "Hoe was je tafel? " : "How was your table? ")}`],
      ["📍", nl ? "<b>Jouw tip in de Sunday Sips!</b> Ken jij een leuk plekje in Amsterdam (café, lunchspot, winkeltje) of een event dat je aanraadt? Stuur het in, dan delen we de leukste tips in de volgende Sunday Sips" : "<b>Your tip in the Sunday Sips!</b> Know a lovely spot in Amsterdam (café, lunch place, little shop) or an event you'd recommend? Send it in and we'll share the best tips in the next Sunday Sips", nl ? "Stuur je tip in" : "Send your tip", `mailto:${INBOX_ADDR}?subject=${encodeURIComponent(nl ? "Mijn tip voor de Sunday Sips" : "My tip for the Sunday Sips")}&body=${encodeURIComponent(nl ? "Mijn tip (plekje of event): \nWaarom ik het aanraad: \nMag mijn voornaam erbij? ja/nee" : "My tip (spot or event): \nWhy I recommend it: \nMay we mention my first name? yes/no")}`],
      ["💌", nl ? "Een leuk meetup-verhaal of nieuwe vriendschap? We delen het graag (met jouw ok)" : "A lovely meetup story or new friendship? We'd love to share it (with your ok)", nl ? "Vertel je verhaal" : "Tell your story", `mailto:${INBOX_ADDR}?subject=${encodeURIComponent(nl ? "Mijn meetup-verhaal" : "My meetup story")}`],
      ["👯‍♀️", nl ? "Ken je iemand die ook nieuwe vriendinnen zoekt? Stuur dit door" : "Know someone who's looking for new friends too? Pass this on", nl ? "Deel met een vriendin" : "Share with a friend", `mailto:?subject=${encodeURIComponent("Women's Meetups in Amsterdam")}&body=${encodeURIComponent((nl ? "Dit lijkt me iets voor jou: " : "This looks like something for you: ") + d.base)}`],
    ].map(([e, t, b, h], n) => `<tr><td width="34" valign="top" style="padding:10px 0;border-top:1px solid #ead9cc;font-size:20px">${e}</td><td style="padding:10px 0;border-top:1px solid #ead9cc;font-size:15px;line-height:1.45">${t}<br><a href="${T(h, ["video", "review", "cafetip", "story", "share"][n])}" style="display:inline-block;margin-top:6px;color:${C.wine};font-weight:700;text-decoration:none;border-bottom:2px solid ${C.pink}">${b} →</a></td></tr>`).join("")}</table>`,
    line,
    `<div style="background:${C.wine};border-radius:18px;padding:20px 20px 14px;margin:16px 0 6px;color:${C.paper}">
<div style="${font};font-size:22px;font-weight:700;color:${C.pink};margin:0 0 6px">${nl ? "Nieuw: onze Facebook-community 🎉" : "New: our Facebook community 🎉"}</div>
<p style="margin:0 0 12px;color:${C.paper}">${nl ? "Een besloten groep alleen voor vrouwen in Amsterdam. Spreek samen een koffie of wandeling af, ook buiten de tafels, en hoor als eerste over nieuwe data." : "A private group just for women in Amsterdam. Plan a coffee or a walk together, also outside the tables, and be the first to hear about new dates."}</p>
${linkBtn(T(fb, "community"), nl ? "Word lid van de community" : "Join the community")}</div>`,
    i.extra ? p(i.extra) : "",
    `<p style="margin:14px 0 4px;font-size:14px;color:${C.soft}">${nl ? "Volg ons ook hier:" : "Follow us here too:"}</p>`,
    `<p style="margin:0 0 6px">${linkBtn(T(igWm, "f-ig"), "Instagram")}${linkBtn(T(igMe, "f-boanna"), nl ? "Boanna op Instagram" : "Boanna on Instagram")}${linkBtn(T(fb, "f-fb"), "Facebook")}${linkBtn(T(tt, "f-tiktok"), "TikTok")}${linkBtn(T(li, "f-linkedin"), "LinkedIn")}</p>`,
    i.me ? `<table cellpadding="0" cellspacing="0" role="presentation" style="margin:18px 0 0"><tr><td width="64" valign="top"><a href="${i.me.video && i.me.photo ? i.me.video : T(igMe, "boanna-photo")}"><img src="${i.me.video && i.me.photo ? i.me.photo : "https://womensmeetupsinamsterdam.nl/mail/boanna-me.jpg"}" width="56" height="70" alt="" style="display:block;width:56px;height:70px;object-fit:cover;border-radius:10px"></a></td><td valign="middle" style="font-size:13px;line-height:1.45;color:${C.soft};padding-left:6px">${i.me.text}<br><a href="${T(igMe, "boanna")}" style="color:${C.wine};font-weight:700">${nl ? "Volg Boanna op Instagram" : "Follow Boanna on Instagram"} @boannap</a></td></tr></table>` : "",
    `<p style="margin:18px 0 0;font-size:13px;color:${C.soft}">${nl ? "Liever geen Sunday Sips meer?" : "Rather not get Sunday Sips?"} <a href="${d.unsub}" style="color:${C.soft}">${nl ? "Uitschrijven" : "Unsubscribe"}</a></p>`,
  ].join("\n");
  return layout(lang, i.intro.replace(/<[^>]+>/g, "").slice(0, 110), body, false, "newsletter");
}

// Welcome to the mailing list (sent once, right after signing up in the footer).
export function mailNewsletterWelcome(lang: Lang, d: { name?: string | null; base: string; unsub: string }) {
  const nl = lang === "nl";
  const first = firstName(d.name || "");
  const book = `${d.base}/go/book?m=welcome`;
  const body = (nl ? [
    h1(`Welkom${first ? `, ${first}` : ""}! 💕`),
    p("Wat leuk dat je erbij bent! Je staat nu op de mailinglijst van Women&rsquo;s Meetups in Amsterdam. Zo werkt het:"),
    p(`<b style="color:${C.wine}">☕ Table of Six</b><br>Eén keer per maand (binnenkort elke twee weken) openen we tafels van zes meiden in een van de gezelligste cafés of hidden spots van Amsterdam. Je vult een kort formulier en een quiz in, wij matchen je aan tafel met vijf meiden die bij je passen.`),
    p(`<b style="color:${C.wine}">🙋‍♀️ Een host aan tafel</b><br>Er is altijd een host die je welkom heet en het gesprek op gang helpt met onze vragenkaartjes. Geen ongemakkelijke stiltes, je eerste koffie is van ons.`),
    p(`<b style="color:${C.wine}">💌 Wat je van ons krijgt</b><br>Als eerste de nieuwe data, leuke plekjes in de stad en af en toe iets extra&rsquo;s alleen voor de lijst. Geen spam, beloofd.`),
    p(`<b style="color:${C.wine}">🗓️ De volgende tafels</b><br>Zondag 10 januari en zondag 7 februari, start tussen 10:00 en 12:15. €12,50 per keer, geen abonnement.`),
    `<p style="margin:6px 0 10px">${btn(book, "Bekijk de data")}</p>`,
    p(`Liever eerst kennismaken? Kom in onze <a href="${d.base}/go/whatsapp?m=welcome" style="color:${C.wine}">WhatsApp-community</a> of <a href="${d.base}/go/community?m=welcome" style="color:${C.wine}">Facebook-community</a>, ik zie je daar graag ☕`),
    p(`<span style="font-size:13px;color:${C.soft}">Toch geen mails meer? <a href="${d.unsub}" style="color:${C.soft}">Uitschrijven</a> kan altijd met één klik.</span>`),
  ] : [
    h1(`Welcome${first ? `, ${first}` : ""}! 💕`),
    p("So happy you&rsquo;re here! You&rsquo;re now on the Women&rsquo;s Meetups in Amsterdam mailing list. Here&rsquo;s how it works:"),
    p(`<b style="color:${C.wine}">☕ Table of Six</b><br>Once a month (soon every two weeks) we open tables of six girls in one of Amsterdam&rsquo;s cosiest cafés or hidden spots. You fill in a short form and a quiz, and we match you with five girls who fit you.`),
    p(`<b style="color:${C.wine}">🙋‍♀️ A host at the table</b><br>There&rsquo;s always a host who welcomes you and gets the conversation going with our question cards. No awkward silences, and your first coffee is on us.`),
    p(`<b style="color:${C.wine}">💌 What you&rsquo;ll get from us</b><br>New dates first, lovely spots in the city and now and then something extra just for the list. No spam, promise.`),
    p(`<b style="color:${C.wine}">🗓️ The next tables</b><br>Sunday 10 January and Sunday 7 February, starting between 10:00 and 12:15. €12.50 per time, no subscription.`),
    `<p style="margin:6px 0 10px">${btn(book, "See the dates")}</p>`,
    p(`Want to say hi first? Join our <a href="${d.base}/go/whatsapp?m=welcome" style="color:${C.wine}">WhatsApp community</a> or <a href="${d.base}/go/community?m=welcome" style="color:${C.wine}">Facebook community</a>, I&rsquo;d love to see you there ☕`),
    p(`<span style="font-size:13px;color:${C.soft}">Rather not get our e-mails? <a href="${d.unsub}" style="color:${C.soft}">Unsubscribe</a> any time with one click.</span>`),
  ]).join("\n");
  return layout(lang, nl ? "Welkom! Zo werken onze tafels van zes" : "Welcome! Here's how our tables of six work", body, true, "welcome");
}

export function mailWaitlistGift(lang: Lang, d: { name: string; code: string; base: string }) {
  const nl = lang === "nl";
  const first = firstName(d.name);
  const tq = `?m=gift&c=${encodeURIComponent(d.code)}`;
  const book = `${d.base}/go/book${tq}`;
  const body = (nl ? [
    h1(`Een klein cadeautje voor jou, ${first} 💕`),
    p("Wat fijn dat je je hebt aangemeld voor onze allereerste tafel op 20 december! De reacties waren overweldigend: de launch zit helemaal vol, dus we sluiten de wachtlijst."),
    p("We zien je heel graag aan tafel, want je hoort eigenlijk al bij de Women&rsquo;s Meetups-community. Daarom krijg je van ons <b>10% korting</b> op je plek op zondag 10 januari of zondag 7 februari."),
    p(`<b style="color:${C.wine}">Boek vóór eind december 💕</b>`),
    `<p style="margin:6px 0 10px">${btn(book, "Pak je 10% korting")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">De knop opent ons boekformulier met je korting er al in. Je persoonlijke code is <b>${d.code}</b> en werkt alleen met jouw e-mailadres.</span>`),
    `<div style="height:1px;background:#ead9cc;margin:22px 0 18px"></div>`,
    `<div style="${font};font-size:28px;font-weight:700;color:${C.wine};line-height:1.15;margin:0 0 10px">Nieuw: onze Facebook-groep! 🎉</div>`,
    p("We hebben nu onze eigen community! Een besloten Facebook-groep, alleen voor vrouwen in Amsterdam. Leer elkaar kennen voor en na de tafels, spreek samen een koffie af en hoor als eerste over nieuwe data."),
    `<p style="margin:6px 0 10px">${btn(`${d.base}/go/community${tq}`, "Word lid van de community")}</p>`,
    p("Hopelijk tot snel aan een van onze tafels ☕"),
  ] : [
    h1(`A little gift for you, ${first} 💕`),
    p("Thank you so much for signing up for our very first table on 20 December! The response was overwhelming: the launch is now completely full, so we&rsquo;re closing the waitlist."),
    p("We&rsquo;d love to see you at the table, because we appreciate that you&rsquo;re already part of the Women&rsquo;s Meetups community. That&rsquo;s why you get <b>10% off</b> your seat on Sunday 10 January or Sunday 7 February."),
    p(`<b style="color:${C.wine}">Book before the end of December 💕</b>`),
    `<p style="margin:6px 0 10px">${btn(book, "Claim your 10% discount")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">The button opens our booking form with your discount already applied. Your personal code is <b>${d.code}</b> and only works with your e-mail address.</span>`),
    `<div style="height:1px;background:#ead9cc;margin:22px 0 18px"></div>`,
    `<div style="${font};font-size:28px;font-weight:700;color:${C.wine};line-height:1.15;margin:0 0 10px">New: our Facebook group! 🎉</div>`,
    p("We now have our own community! A private Facebook group just for women in Amsterdam. Meet each other before and after the tables, plan a coffee together and be the first to hear about new dates."),
    `<p style="margin:6px 0 10px">${btn(`${d.base}/go/community${tq}`, "Join the community")}</p>`,
    p("Hope to see you soon at one of our tables ☕"),
  ]).join("\n");
  return layout(lang, nl ? "Een klein cadeautje: 10% korting op je plek aan tafel" : "A little gift: 10% off your seat at the table", body, true, "gift", d.code);
}

// Once, after Boanna's ok (29 dec 2026): table guests who booked before the newsletter tick box existed. One click = subscribed.
export function mailNewsInvite(lang: Lang, d: { name: string; url: string }) {
  const nl = lang === "nl";
  const first = firstName(d.name);
  const body = (nl ? [
    h1(`Wil je de Sunday Sips ook, ${first}? ☕`),
    p("Superleuk dat je bij ons aan tafel komt! Elke donderdag stuur ik de Sunday Sips: een korte, gezellige mail met de leukste cafétips in Amsterdam, nieuwe tafels, de vraag van de week en kortingen van onze partners."),
    p("Toen jij boekte, stond het vinkje voor de nieuwsbrief er nog niet bij. Daarom vraag ik het je zo even. Lijkt het je leuk? Eén klik is genoeg."),
    `<p style="margin:6px 0 10px">${btn(d.url, "Ja, stuur me de Sunday Sips")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">Geen zin? Dan hoef je niets te doen, je krijgt dan geen nieuwsbrief. Afmelden kan altijd.</span>`),
  ] : [
    h1(`Would you like the Sunday Sips too, ${first}? ☕`),
    p("So lovely that you&rsquo;re joining us at the table! Every Thursday I send the Sunday Sips: a short, cosy e-mail with the best café tips in Amsterdam, new tables, the question of the week and discounts from our partners."),
    p("When you booked, the newsletter tick box wasn&rsquo;t there yet. That&rsquo;s why I&rsquo;m asking you this way. Sounds fun? One click is all it takes."),
    `<p style="margin:6px 0 10px">${btn(d.url, "Yes, send me the Sunday Sips")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">Not for you? Then you don&rsquo;t need to do anything, you won&rsquo;t get the newsletter. You can unsubscribe any time.</span>`),
  ]).join("\n");
  return layout(lang, nl ? "Eén klik en je krijgt elke donderdag de Sunday Sips" : "One click and you get the Sunday Sips every Thursday", body, true, "newsinvite", "");
}

// Automatic, once: got a personal code, hasn't booked yet. "One last step".
export function mailCodeReminder(lang: Lang, d: { name: string; code: string; base: string; until: string; next?: NextTable | null }) {
  const nl = lang === "nl";
  const first = firstName(d.name) || (nl ? "Hoi" : "Hi");
  const next = d.next === undefined ? pickNextTable() : d.next;
  const book = `${d.base}/go/book?m=codereminder&c=${encodeURIComponent(d.code)}${next ? `&l=top&d=${next.id}` : ""}`;
  // Short, one button (Boanna, 30 dec 2026: the short reminder with one button works best).
  const button = next ? tableBtn(book, lang, next.date) : `<p style="margin:6px 0 14px">${btn(book, nl ? "Kies je zondag" : "Choose your Sunday")}</p>`;
  const body = (nl ? [
    h1(`${first}, je plekje staat klaar 💕`),
    p(`Je <b>10% korting</b> zit al in de knop, dus het is echt één klikje.`),
    button,
    p(`<span style="font-size:14px;color:${C.soft}">Code <b>${d.code}</b> geldt t/m ${d.until}. Liever een andere zondag? Die kies je gewoon in het formulier.</span>`),
  ] : [
    h1(`${first}, your seat is waiting 💕`),
    p(`Your <b>10% off</b> is already in the button, so it really is one little click.`),
    button,
    p(`<span style="font-size:14px;color:${C.soft}">Code <b>${d.code}</b> is valid until ${d.until}. Rather another Sunday? Just pick it in the form.</span>`),
  ]).join("\n");
  return layout(lang, nl ? "Je 10% korting staat nog voor je klaar" : "Your 10% off is still waiting for you", body, true, "codereminder", d.code);
}

// Automatic: she reached payment but it didn't come through (sent once, ~next morning).
export function mailPayNudge(lang: Lang, d: { name: string; event_id: string; link: string; hot?: number }) {
  const nl = lang === "nl";
  const first = firstName(d.name);
  const dt = new Date(d.event_id + "T12:00:00+01:00");
  const day = new Intl.DateTimeFormat(nl ? "nl-NL" : "en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Amsterdam" }).format(dt);
  const body = (nl ? [
    h1(`${first}, nog één stap naar nieuwe vriendinnen 💕`),
    p(`Je hebt je match al ingevuld, wat leuk! Alleen je betaling voor <b>${day}</b> is nog niet rond. Geen zorgen, je gegevens hebben we bewaard.`),
    p("Er staat een stoel voor je klaar. Dit is de laatste stap naar vijf nieuwe vriendinnen ☕"),
    ...([p(`<b style="color:${C.wine}">${(d.hot ?? 0) >= 2 ? "Bijna een volle tafel: nog maar een paar plekken. Binnenkort een wachtlijst, wees er nu nog snel bij!" : (d.hot ?? 0) >= 1 ? "De vriendinnenplekjes gaan hard, wees er snel bij!" : "Zorg dat je nog een plekje hebt, wees er op tijd bij!"}</b>`)]),
    `<p style="margin:6px 0 10px">${btn(d.link, "Neem plaats aan tafel!")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">Twijfel je nog of heb je een vraag? Antwoord gewoon op deze mail, ik lees alles zelf.</span>`),
  ] : [
    h1(`${first}, one last step to new friends 💕`),
    p(`You already did your match, how fun! Only your payment for <b>${day}</b> isn't done yet. No worries, we saved your details.`),
    p("There's a chair waiting for you. This is the last step to five new friends ☕"),
    ...([p(`<b style="color:${C.wine}">${(d.hot ?? 0) >= 2 ? "Almost a full table: just a few seats left. Soon a waitlist, be quick!" : (d.hot ?? 0) >= 1 ? "The seats are going fast, be quick!" : "Make sure you grab your seat in time!"}</b>`)]),
    `<p style="margin:6px 0 10px">${btn(d.link, "Take your seat at the table!")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">Still doubting or have a question? Just reply to this e-mail, I read everything myself.</span>`),
  ]).join("\n");
  return layout(lang, nl ? "Er staat een stoel voor je klaar aan tafel" : "There's a chair waiting for you at the table", body, true, "paynudge");
}

// Automatic, once: started the sign-up (left her e-mail) but didn't finish.
export function mailQuizNudge(lang: Lang, d: { name: string; link: string; hot?: number }) {
  const nl = lang === "nl";
  const first = firstName(d.name) || (nl ? "Hoi" : "Hi");
  const body = (nl ? [
    h1(`${first}, je bent begonnen aan je match, geweldig! 💕`),
    p("Je was al lekker op weg met je aanmelding. Nog een paar vragen en we kunnen je matchen aan een tafel met vijf meiden die bij je passen."),
    p("Er staat een stoel voor je klaar. Dit is de laatste stap naar nieuwe vriendinnen ☕"),
    ...([p(`<b style="color:${C.wine}">${(d.hot ?? 0) >= 2 ? "Bijna een volle tafel: nog maar een paar plekken. Binnenkort een wachtlijst, wees er nu nog snel bij!" : (d.hot ?? 0) >= 1 ? "De vriendinnenplekjes gaan hard, wees er snel bij!" : "Zorg dat je nog een plekje hebt, wees er op tijd bij!"}</b>`)]),
    `<p style="margin:6px 0 10px">${btn(d.link, "Maak je match af")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">Twijfel je nog of heb je een vraag? Antwoord gewoon op deze mail, ik lees alles zelf.</span>`),
  ] : [
    h1(`${first}, you started your match, amazing! 💕`),
    p("You were well on your way with your sign-up. Just a few more questions and we can match you to a table with five women who fit you."),
    p("There's a chair waiting for you. This is the last step to new friends ☕"),
    ...([p(`<b style="color:${C.wine}">${(d.hot ?? 0) >= 2 ? "Almost a full table: just a few seats left. Soon a waitlist, be quick!" : (d.hot ?? 0) >= 1 ? "The seats are going fast, be quick!" : "Make sure you grab your seat in time!"}</b>`)]),
    `<p style="margin:6px 0 10px">${btn(d.link, "Finish your match")}</p>`,
    p(`<span style="font-size:14px;color:${C.soft}">Still doubting or have a question? Just reply to this e-mail, I read everything myself.</span>`),
  ]).join("\n");
  return layout(lang, nl ? "Nog een paar vragen en je zit aan tafel" : "A few more questions and you're at the table", body, true, "quiznudge");
}

// Personal follow-up written by the Mail-agent and approved by Boanna in her dashboard (one mail per click, never automatic).
export function mailPersonal(lang: Lang, d: { text: string; preheader?: string }) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const link = (s: string) => s.replace(/(https:\/\/womensmeetupsinamsterdam\.(?:nl|com)[^\s<]*)/g, `<a href="$1" style="color:${C.tomato};white-space:nowrap;font-size:13.5px">$1</a>`);
  const body = d.text.trim().split(/\n{2,}/).map((para) => p(link(esc(para)).replace(/\n/g, "<br>"))).join("\n");
  return layout(lang, d.preheader ?? d.text.slice(0, 90), body, false, "persoonlijk");
}
