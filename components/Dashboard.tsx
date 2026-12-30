"use client";
import { EVENTS } from "@/lib/site";
import { planTables, toGuest, LANG_NL } from "@/lib/tables";

import { useEffect, useRef, useState } from "react";
import { partnerMail, partnerMailText } from "@/lib/partnerMail";

/** Opens a new mail in Gmail, in Boanna's Gmail (choose hello@ as sender). */
const gmail = (o: { to?: string; bcc?: string; su?: string; body?: string }) =>
  "https://mail.google.com/mail/?authuser=" + encodeURIComponent("boannanp@gmail.com") + "&view=cm&fs=1" +
  (o.to ? "&to=" + encodeURIComponent(o.to) : "") + (o.bcc ? "&bcc=" + encodeURIComponent(o.bcc) : "") +
  (o.su ? "&su=" + encodeURIComponent(o.su) : "") + (o.body ? "&body=" + encodeURIComponent(o.body) : "");


/* eslint-disable @typescript-eslint/no-explicit-any */
type Data = any;

const SECTION_NAMES: Record<string, string> = {
  top: "Bovenaan (header)", why: "Waarom het anders is", meetups: "Komende tafels", experience: "De ervaring", how: "Hoe het werkt", join: "Aanmeldformulier",
  faq: "Vragen", "new-friends": "Vriendinnen maken", reviews: "Reviews", gallery: "Foto's",
};
const TYPE_NAMES: Record<string, string> = { chatter: "Kletskous", connector: "Verbinder", explorer: "Ontdekker", listener: "Luisteraar" };
const BEST_NAMES: Record<string, string> = { people: "De meiden", cards: "De kaartjes", cafe: "Het café", vibe: "De sfeer" };
const AGAIN_NAMES: Record<string, string> = { yes: "Zeker", maybe: "Misschien", no: "Nee" };
const MATCH_NAMES: Record<string, string> = { "3": "Helemaal", "2": "Best wel", "1": "Niet echt" };

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const TOPIC_NAMES: Record<string, string> = { meetup: "Vraag over meetup", aanmelding: "Vraag over boeking", samenwerken: "Samenwerken", host: "Wil host worden", idee: "Idee of tip", anders: "Anders" };
const PKG_NAMES: Record<string, string> = { proeftafel: "Proeftafel", maand1: "1x per maand €19", maand2: "2x per maand €35", "weet-niet": "Weet nog niet" };
const FIELD_NAMES: Record<string, string> = { first_name: "Voornaam", name: "Naam", email: "E-mail", phone: "Telefoon", contact_pref: "WhatsApp of mail", wa_consent: "WhatsApp-toestemming", age: "Leeftijd", hood: "Buurt", neighbourhood: "Buurt", contact: "WhatsApp of mail", instagram: "Instagram", consent: "Akkoord privacy", field: "Werkveld", language: "Taal", hoping: "Wat ze hopen", quiz: "Quiz", table_wish: "Tafelwens", found_via: "Hoe gevonden", form_ease: "Makkelijk?", event: "Datum" };

const PALETTE = ["#E4472F", "#F3A9B8", "#4F7DB8", "#4E6B3A", "#D9652B", "#8E1B2C", "#F5C9A9", "#9DB48A"];

function sourceName(r: string): string {
  const x = (r || "").toLowerCase();
  if (!x || x === "direct") return "Direct (link of getypt)";
  if (x.startsWith("qr-flyer")) return "Flyer-QR of WhatsApp-link (op telefoon, geschat)";
  if (x.includes("instagram")) return "Instagram";
  if (x.includes("google")) return "Google";
  if (x.includes("whatsapp") || x.includes("wa.me")) return "WhatsApp";
  if (x.includes("tiktok")) return "TikTok";
  if (x.includes("linkedin") || x.includes("lnkd.in")) return "LinkedIn";
  if (x.includes("facebook") || x.includes("fb.")) return "Facebook";
  if (x.includes("bing") || x.includes("duckduckgo") || x.includes("ecosia")) return "Andere zoekmachine";
  if (x.includes("chatgpt") || x.includes("openai") || x.includes("perplexity") || x.includes("claude")) return "AI (ChatGPT e.d.)";
  if (x.includes("womensmeetupsinamsterdam")) return "Direct (link of getypt)";
  return r;
}

function group(rows: [string, number][], fn: (k: string) => string): [string, number][] {
  const m = new Map<string, number>();
  for (const [k, v] of rows) m.set(fn(k), (m.get(fn(k)) ?? 0) + Number(v));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function Donut({ rows, empty }: { rows: [string, number][]; empty: string }) {
  const tot = rows.reduce((a, [, v]) => a + v, 0);
  if (!tot) return <p className="db-empty">{empty}</p>;
  let acc = 0;
  const grad = rows.map(([, v], i) => { const a = (acc / tot) * 360; acc += v; return `${PALETTE[i % PALETTE.length]} ${a}deg ${(acc / tot) * 360}deg`; }).join(",");
  return (
    <div className="db-donut">
      <div className="db-ring" style={{ background: `conic-gradient(${grad})` }}><span><b>{tot}</b><small>totaal</small></span></div>
      <ul>{rows.map(([k, v], i) => <li key={k}><i style={{ background: PALETTE[i % PALETTE.length] }} />{k}<b>{Math.round((v / tot) * 100)}%</b></li>)}</ul>
    </div>
  );
}


function VisitorsChart({ byDay }: { byDay: { d: string; v: number }[] }) {
  const [gran, setGran] = useState<"dag" | "week" | "maand" | "jaar">("dag");
  const fmt = (o: Intl.DateTimeFormatOptions, d: Date) => new Intl.DateTimeFormat("nl-NL", o).format(d);
  const m = new Map<string, { label: string; v: number }>();
  for (const x of byDay) {
    const d = new Date(`${x.d}T12:00:00`);
    let key = x.d, label = fmt({ day: "numeric", month: "short" }, d);
    if (gran === "week") { const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7)); key = mon.toISOString().slice(0, 10); label = `wk ${fmt({ day: "numeric", month: "short" }, mon)}`; }
    if (gran === "maand") { key = x.d.slice(0, 7); label = fmt({ month: "short", year: "numeric" }, d); }
    if (gran === "jaar") { key = x.d.slice(0, 4); label = key; }
    const cur = m.get(key) ?? { label, v: 0 }; cur.v += Number(x.v); m.set(key, cur);
  }
  const rows = [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([, r]) => r);
  const max = Math.max(1, ...rows.map((r) => r.v));
  const total = rows.reduce((a, r) => a + r.v, 0);
  return (<>
    <div className="db-gran">{(["dag", "week", "maand", "jaar"] as const).map((g) => <button key={g} aria-pressed={gran === g} onClick={() => setGran(g)}>Per {g}</button>)}<span>{total} bezoekers in totaal</span></div>
    {rows.length ? (
      <div className="db-days-chart">
        {rows.map((r, i) => <div key={i} title={`${r.label}: ${r.v}`}><b>{r.v}</b><span style={{ height: `${(r.v / max) * 100}%` }} /><small>{r.label}</small></div>)}
      </div>
    ) : <p className="db-empty">Nog geen bezoekers</p>}
  </>);
}

type ExpSlot = { started?: string; lang?: string | null; variants?: { variant: string; visitors: number; submitted: number }[] };
/** Winner of a running test (B or C vs A), or null: every variant >= 150 visitors, 7 days, >= 20% relative better than A, p < 0.1 (two-sided z-test). */
function abWinner(t: ExpSlot): string | null {
  const vs = t.variants || []; const a = vs.find((v) => v.variant === "A");
  if (!a || vs.length < 2 || vs.some((v) => v.visitors < 150)) return null;
  if (!t.started || Date.now() - new Date(t.started).getTime() < 7 * 86400000) return null;
  const pa = a.submitted / a.visitors; let best: string | null = null; let bestP = pa;
  for (const v of vs) {
    if (v.variant === "A") continue;
    const pv = v.submitted / v.visitors; const pool = (a.submitted + v.submitted) / (a.visitors + v.visitors);
    const se = Math.sqrt(pool * (1 - pool) * (1 / a.visitors + 1 / v.visitors));
    if (se > 0 && pv >= pa * 1.2 && pv > pa && (pv - pa) / se >= 1.645 && pv > bestP) { best = v.variant; bestP = pv; }
  }
  return best;
}

type Tip = { level: "go" | "fix" | "info"; text: React.ReactNode };

function advice(data: any): Tip[] {
  const f = data.funnel || {}; const s = data.signups || {}; const rv = data.reviews || {}; const x = data.extra || {};
  const tips: Tip[] = [];
  const v = Number(f.visit) || 0;
  if (v < 30) return [{ level: "info", text: <>Nog maar {v} bezoekers in deze periode. Vanaf zo&apos;n 30 geef ik hier concreet advies, daarvoor is het vooral toeval.</> }];
  const r = (a: number, b: number) => (b ? a / b : 0);
  if (r(f.saw_events, v) < 0.4) tips.push({ level: "fix", text: <>Minder dan de helft ziet de <b>komende tafels</b> ({pct(f.saw_events, v)}%). Zet de data hoger op de pagina of maak de knop bovenaan duidelijker.</> });
  if (f.saw_events >= 15 && r(f.form_start, f.saw_events) < 0.2) tips.push({ level: "fix", text: <>Veel meiden zien de tafels maar beginnen niet aan het formulier ({pct(f.form_start, f.saw_events)}%). Test een duidelijkere knop, of zet de prijs en &quot;je eerste koffietje krijg je van ons&quot; vlak bij de datum.</> });
  if (f.form_start >= 10 && r(f.quiz_done, f.form_start) < 0.6) tips.push({ level: "fix", text: <>Een flink deel stopt tijdens de quiz ({pct(f.quiz_done, f.form_start)}% maakt hem af). Overweeg 4 vragen in plaats van 5, of zeg erbij &quot;duurt 30 seconden&quot;.</> });
  if (f.quiz_done >= 10 && r(f.submitted, f.quiz_done) < 0.7) {
    const d = Object.entries(x.dropoff_field || {}).sort((a: any, b: any) => b[1] - a[1])[0];
    tips.push({ level: "fix", text: <>Na de quiz haakt nog {100 - pct(f.submitted, f.quiz_done)}% af.{d ? <> Het vaakst stoppen ze bij het veld <b>{FIELD_NAMES[d[0]] ?? d[0]}</b>. Maak dat veld optioneel of korter.</> : " Kijk of de prijs of de laatste velden afschrikken."}</> });
  }
  const dev = (x.conv_device || []) as { device: string; visitors: number; submitted: number }[];
  const mob = dev.find((d) => d.device === "mobile"); const desk = dev.find((d) => d.device === "desktop");
  if (mob && desk && mob.visitors >= 20 && desk.visitors >= 10 && r(mob.submitted, mob.visitors) < r(desk.submitted, desk.visitors) * 0.6)
    tips.push({ level: "fix", text: <>Op de <b>telefoon</b> meldt maar {pct(mob.submitted, mob.visitors)}% zich aan, op de laptop {pct(desk.submitted, desk.visitors)}%. Loop het formulier eens zelf door op je telefoon: daar zit iets dat hapert.</> });
  const ease = s.form_ease || {}; const easeTot = Object.values(ease).reduce((a: number, b: any) => a + Number(b), 0) as number;
  const hard = Object.entries(ease).filter(([k]) => !/easy|makkelijk|super/i.test(k)).reduce((a, [, b]) => a + Number(b), 0);
  if (easeTot >= 10 && hard / easeTot > 0.2) tips.push({ level: "fix", text: <>{Math.round((hard / easeTot) * 100)}% vindt het formulier niet super makkelijk. Lees de wensen-tekstjes, daar staat vaak waarom.</> });
  const refs = ((x.conv_ref || []) as { r: string; visitors: number; submitted: number }[]).filter((q) => q.visitors >= 10);
  const best = [...refs].sort((a, b) => r(b.submitted, b.visitors) - r(a.submitted, a.visitors))[0];
  if (best && best.submitted > 0) tips.push({ level: "go", text: <>Bezoekers via <b>{best.r}</b> melden zich het best aan ({pct(best.submitted, best.visitors)}%). Daar loont het om meer te posten.</> });
  if (!Object.keys(x.utm || {}).length) tips.push({ level: "info", text: <>Tip: zet in je Instagram-bio de link <code>womensmeetupsinamsterdam.nl/ig</code>. Dan zie je precies hoeveel aanmeldingen uit je bio komen.</> });
  // A/B(/C) tests: same rules as the Conversie-agent (min. 150 visitors per variant, 7 days, winner >= 20% better than A with p < 0.1).
  for (const [slot, t] of Object.entries((data.experiments || {}) as Record<string, ExpSlot>)) {
    const w = abWinner(t);
    if (w) tips.push({ level: "go", text: <>De test <b>{slot}</b>{t.lang ? ` (alleen ${t.lang.toUpperCase()})` : ""} heeft een winnaar: <b>variant {w}</b>. Zeg het en ik zet die vast.</> });
  }
  const faq = (x.faq_opened || []) as { label: string; n: number }[];
  if (faq[0] && faq[0].n >= 5) tips.push({ level: "info", text: <>De vraag die het vaakst wordt opengeklikt: <b>&quot;{faq[0].label.replace(/^faq:/, "")}&quot;</b>. Zet dat antwoord ook hoger op de pagina, mensen willen het blijkbaar weten vóór ze boeken.</> });
  const sc = data.scroll || {}; if (sc["50"] !== undefined && r(Number(sc["50"]), v) < 0.4) tips.push({ level: "fix", text: <>Maar {pct(Number(sc["50"]), v)}% komt halverwege de pagina. Houd het belangrijkste (datum, prijs, knop) bovenin.</> });
  const ratings = rv.rating || {}; const rc = Number(rv.count) || 0;
  if (rc >= 5 && Number(rv.avg_rating) < 4) tips.push({ level: "fix", text: <>De gemiddelde score is {rv.avg_rating}. Lees de zinnetjes hieronder: is het de plek, de groep of de kaartjes?</> });
  const m = rv.match || {}; const mTot = Object.values(m).reduce((a: number, b: any) => a + Number(b), 0) as number;
  if (mTot >= 5 && Number(m["1"] || 0) / mTot > 0.25) tips.push({ level: "fix", text: <>Meer dan een kwart vond dat het niet echt klikte aan tafel. Kijk naar de quiz-types per tafel: misschien mix je te veel stille en drukke types.</> });
  const ag = rv.again || {}; const agTot = Object.values(ag).reduce((a: number, b: any) => a + Number(b), 0) as number;
  if (agTot >= 5 && Number(ag.yes || 0) / agTot > 0.7) tips.push({ level: "go", text: <>{Math.round((Number(ag.yes) / agTot) * 100)}% wil zeker terugkomen. Perfect moment voor de vriendinnenkorting: &quot;neem een vriendin mee&quot;.</> });
  void ratings;
  const lang = data.by_lang || {}; const en = Number(lang.en || 0), nl = Number(lang.nl || 0);
  if (en + nl >= 30 && en / (en + nl) > 0.4) tips.push({ level: "go", text: <>{Math.round((en / (en + nl)) * 100)}% van de bezoekers zit op de Engelse site. Plan genoeg Engelstalige tafels.</> });
  const evs = (x.events || []) as { event_id: string; seats: number; waitlist: number }[];
  const full = evs.find((e) => e.waitlist >= 6);
  if (full) tips.push({ level: "go", text: <>Er staan {full.waitlist} meiden op de wachtlijst voor <b>{full.event_id}</b>. Dat is een hele extra tafel: open er één bij.</> });
  const g = data.google;
  if (g?.connected) {
    const near = (g.queries || []).filter((q: any) => q.position > 8 && q.position <= 20 && q.impressions >= 10).sort((a: any, b: any) => b.impressions - a.impressions)[0];
    if (near) tips.push({ level: "go", text: <>Je staat op plek {near.position} in Google voor <b>&quot;{near.q}&quot;</b> ({near.impressions}x gezien). Dat is net pagina 2. Een blog of een extra vraag over dit onderwerp kan je naar pagina 1 tillen.</> });
    const lowCtr = (g.queries || []).filter((q: any) => q.position <= 5 && q.impressions >= 30 && q.clicks / q.impressions < 0.03)[0];
    if (lowCtr) tips.push({ level: "fix", text: <>Je staat hoog voor <b>&quot;{lowCtr.q}&quot;</b>, maar bijna niemand klikt. Je titel en beschrijving in Google kunnen aantrekkelijker; zeg het en ik pas ze aan.</> });
  }
  if (!tips.length) tips.push({ level: "go", text: <>Alles ziet er gezond uit. Niets aanpassen, gewoon blijven posten.</> });
  return tips.slice(0, 7);
}

function Bars({ data, names, unit = "" }: { data: any; names?: Record<string, string>; unit?: string }) {
  const rows: [string, number][] = (Array.isArray(data) ? data : Object.entries(data || {})).map((r: any) => [String(r[0]), Number(r[1])] as [string, number]).sort((a: [string, number], b: [string, number]) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map((r) => Number(r[1])));
  if (!rows.length) return <p className="db-empty">Nog geen data</p>;
  return (
    <div className="db-bars">
      {rows.map(([k, v]) => (
        <div className="db-bar" key={k}>
          <span className="db-bl">{names?.[k] ?? k}</span>
          <span className="db-track"><span style={{ width: `${(Number(v) / max) * 100}%` }} /></span>
          <b>{v}{unit}</b>
        </div>
      ))}
    </div>
  );
}

function Card({ title, hint, children, wide }: { title: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className={`db-card${wide ? " wide" : ""}`}>
      <h3>{title}</h3>
      {hint && <p className="db-hint">{hint}</p>}
      {children}
    </section>
  );
}

export default function Dashboard() {
  const [pw, setPw] = useState(""); const [days, setDays] = useState(30);
  const [view, setView] = useState<"overview" | "mails" | "agents">("overview");
  const [data, setData] = useState<Data | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  const formRef = useRef<HTMLFormElement>(null); const autoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reqId = useRef(0);
  const cache = useRef<Record<number, Data>>({});
  async function fetchPeriod(p: string, d: number) {
    const r = await fetch("/api/dashboard", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: p, days: d }) }).catch(() => null);
    return r && r.ok ? ((await r.json()) as Data) : null;
  }
  async function load(p = pw, d = days, fresh = false) {
    const my = ++reqId.current; // only the newest click may update the screen, so a slow older answer can't overwrite it
    if (!fresh && cache.current[d]) { setData(cache.current[d]); setErr(""); } // instant from memory, then refresh quietly
    else setBusy(true);
    setErr("");
    const r = await fetch("/api/dashboard", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: p, days: d }) }).catch(() => null);
    if (my !== reqId.current) return;
    setBusy(false);
    if (!r || !r.ok) { setErr("Dat wachtwoord klopt niet."); setData(null); return; }
    const j = await r.json();
    cache.current[d] = j;
    if (my !== reqId.current) return;
    setData(j);
    // Fetch the other periods in the background, so switching is instant.
    for (const other of [7, 30, 90, 365]) if (other !== d && !cache.current[other]) fetchPeriod(p, other).then((x) => { if (x) cache.current[other] = x; });
    try { sessionStorage.setItem("wma-db", p); localStorage.setItem("wma-owner", "1"); } catch {}
    // Chrome/Android: bewaar in de wachtwoordkluis (Safari biedt dat zelf aan na het formulier).
    try { const PC = (window as any).PasswordCredential; if (PC && fresh === false) navigator.credentials.store(new PC({ id: "Boanna", password: p })).catch(() => {}); } catch {}
  }
  useEffect(() => { try { const s = sessionStorage.getItem("wma-db"); if (s) { setPw(s); load(s, days); } } catch {} }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function setTables(event: string, open: number) {
    await fetch("/api/dashboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, days, tables: { event, open } }) });
    cache.current = {}; load(pw, days, true);
  }

  async function approve(id: string, approved: boolean) {
    await fetch("/api/dashboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, approve: { id, approved } }) });
    cache.current = {}; load(pw, days, true);
  }

  if (!data) {
    return (
      <main className="db-login">
        <form ref={formRef} onSubmit={(e) => { e.preventDefault(); if (autoTimer.current) clearTimeout(autoTimer.current); load(); }}>
          <h1 className="display">Jouw dashboard ☕</h1>
          <p>Alleen voor Boanna.</p>
          {/* gebruikersnaam voor de wachtwoordkluis, zodat inloggen met Touch ID / Face ID werkt */}
          <input type="text" name="username" autoComplete="username" defaultValue="Boanna" readOnly aria-hidden="true" tabIndex={-1} style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 1, height: 1 }} />
          <input type="password" name="password" id="password" value={pw} autoFocus enterKeyHint="go" placeholder="Wachtwoord" autoComplete="current-password"
            onChange={(e) => {
              const v = e.target.value; const jumped = v.length - pw.length > 1; // filled in at once = wachtwoordkluis / Face ID
              setPw(v);
              if (autoTimer.current) clearTimeout(autoTimer.current);
              // Automatisch openen zodra het wachtwoord erin staat: meteen bij invullen via de kluis, anders na een korte pauze in het typen.
              if (v.length >= 4) autoTimer.current = setTimeout(() => formRef.current?.requestSubmit(), jumped ? 50 : 900);
            }} />
          <button className="btn btn-wine" disabled={busy}>{busy ? "…" : "Open dashboard"}</button>
          {err && <p style={{ color: "var(--tomato)" }}>{err}</p>}
        </form>
      </main>
    );
  }

  const f = data.funnel || {}; const s = data.signups || {}; const rv = data.reviews || {}; const x = data.extra || {};
  const steps: [string, number][] = [["kwamen op je website", f.visit], ["scrolden door tot de datums", f.saw_events], ["begonnen met het aanmeldformulier", f.form_start], ["maakten de persoonlijkheidsquiz af", f.quiz_done], ["meldden zich echt aan", f.submitted]];
  const drops = steps.slice(1).map(([k, v], i) => [k, pct(v, steps[i][1])] as [string, number]);
  const worst = drops.filter(([, p]) => f.visit > 10).sort((a, b) => a[1] - b[1])[0];
  const sections = (data.sections || []).map((x: any) => [SECTION_NAMES[x.label] ?? x.label, Number(x.secs)] as [string, number]);
  const topSection = sections[0];
  const exp = (data.experiment || []) as { variant: string; visitors: number; submitted: number }[];
  const sinceStr = (data as unknown as { since?: string }).since;
  const sinceDate = sinceStr ? new Date(`${sinceStr}T12:00:00`) : null;
  const periodStart = new Date(Date.now() - days * 86400000);
  const sinceNl = sinceDate ? new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric" }).format(sinceDate) : "";
  const periodLabel = sinceDate && sinceDate > periodStart ? `sinds de start op ${sinceNl}` : `laatste ${days} dagen`;
  const byDay = (data.by_day || []) as { d: string; v: number }[]; const maxDay = Math.max(1, ...byDay.map((x) => x.v));

  return (
    <main className="db">
      <header className="db-head">
        <div>
          <h1 className="display">Dashboard</h1>
          <p>Women&apos;s Meetups in Amsterdam · eigen statistieken, zonder cookies{sinceNl ? ` · we tellen sinds ${sinceNl}` : ""}</p>
        </div>
        <div className={`db-days${busy ? " busy" : ""}`}>
          {([[7, "Week"], [30, "Maand"], [90, "3 maanden"], [365, "Jaar"]] as const).map(([d, l]) => <button key={d} aria-pressed={days === d} onClick={() => { setDays(d); load(pw, d); }}>{l}</button>)}
          {busy && <span className="db-loading">⏳ even laden…</span>}
        </div>
      </header>

      <nav className="db-tabs" aria-label="Onderdelen">
        <button aria-pressed={view === "overview"} onClick={() => setView("overview")}>📊 Overzicht</button>
        <button aria-pressed={view === "mails"} onClick={() => setView("mails")}>📬 Mails{data.mail2?.mails?.length ? ` (${data.mail2.mails.length})` : ""}</button>
        <button aria-pressed={view === "agents"} onClick={() => setView("agents")}>🤖 Agents{(() => { const n = ((data as any).agents?.items || []).filter((i: any) => i.status === "klaar" && !HIDDEN_ITEM(i) && !(i.platform === "whatsapp" && i.wa_group)).length; return n ? ` (${n})` : ""; })()}</button>
      </nav>

      {view === "agents" ? <Agents a={(data as any).agents} pw={pw} reload={() => load(pw, days, true)} /> : view === "mails" ? <MailCenter m2={data.mail2} mails={data.mails || []} subs={data.subs} /> : <>

      {(() => {
        const tbs = ((data as unknown as { tables?: Record<string, { open: number; paid: number; guests?: number; pending: number; waitlist: number }> }).tables ?? {});
        const upcoming = EVENTS.filter((e) => new Date(e.end) > new Date());
        const paidTot = upcoming.reduce((a, e) => a + (tbs[e.id]?.paid ?? 0) - (tbs[e.id]?.guests ?? 0), 0); // real payers only, invited guests apart
        const guestTot = upcoming.reduce((a, e) => a + (tbs[e.id]?.guests ?? 0), 0);
        const waitTot = upcoming.reduce((a, e) => a + (tbs[e.id]?.waitlist ?? 0), 0);
        const sources = group((data.referrers || []).map((x: any) => [x.r, Number(x.n)] as [string, number]), sourceName);
        const found = group(Object.entries((s.found_via || {}) as Record<string, number>).map(([k, v]) => [k, Number(v)] as [string, number]), (k) => ({ "Through a friend": "Via een vriendin", "Something else": "Anders" } as Record<string, string>)[k.split(":")[0].trim()] ?? ((k.split(":")[0].trim().replace(/^\?$/, "")) || "Niet ingevuld"));
        return (<>
          <div className="db-kpis db-kpis-color">
            <div className="k1"><small>👀 Bezoekers</small><b>{data.visitors}</b><em>{periodLabel}</em></div>
            <div className="k2"><small>📝 Aanmeldingen</small><b>{f.submitted ?? 0}</b><em>via de site, {periodLabel}</em></div>
            <div className="k3"><small>🎯 Conversie</small><b>{pct(f.submitted, f.visit)}%</b><em>van bezoeker naar aanmelding</em></div>
            <div className="k4"><small>💳 Betaalde plekken</small><b>{paidTot}</b><em>{guestTot ? `+ ${guestTot} genodigd · ` : ""}{waitTot} op de wachtlijst · komende meetups</em></div>
          </div>


          <div className="db-advice db-partners">
            <h3>Komende meetups 🪑</h3>
            <p className="db-hint">Per datum zie je elke tafel met 6 stoelen. Donker = betaald, oranje = genodigd, roze = bezig met betalen. Een nieuwe tafel gaat vanzelf open zodra de vorige vol is (max. 4).</p>
            {upcoming.map((e) => {
              const tb = tbs[e.id] ?? { open: 1, paid: 0, pending: 0, waitlist: 0 };
              // A new table only opens once the previous one is full (6/6): table 2 appears at 6 girls, table 3 at 12, max 4.
              const filled = (tb.paid ?? 0) + (tb.pending ?? 0);
              const open = e.soldOut ? e.tables.length : Math.min(e.tables.length, Math.floor(filled / 6) + 1);
              return (
                <div className="db-ev" key={e.id}>
                  <div className="db-ev-h"><b>{new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "long" }).format(new Date(e.date))}</b>
                    <span>{tb.paid - (tb.guests ?? 0)} betaald{tb.guests ? ` · ${tb.guests} genodigd` : ""}{tb.pending ? ` · ${tb.pending} bezig met betalen` : ""}{tb.waitlist ? ` · ${tb.waitlist} wachtlijst` : ""}{e.soldOut ? " · uitverkocht (lancering)" : ""}</span></div>
                  <div className="db-tables">
                    {Array.from({ length: open }, (_, ti) => {
                      const invited = e.tables[ti]?.taken ?? 0; // seats filled by hand (e.g. invited girls at the launch)
                      // Seats in order: paying girls, then invited guests (orange), then girls busy paying (pink).
                      const payers = tb.paid - (tb.guests ?? 0), base = ti * 6;
                      const kind = (si: number) => { if (si < invited) return "inv"; const k = base + si - invited; return k < payers ? "paid" : k < tb.paid ? "inv" : k < tb.paid + tb.pending ? "pend" : ""; };
                      const seats = Array.from({ length: 6 }, (_, si) => kind(si));
                      const guestsHere = seats.filter((c) => c === "inv").length, takenHere = seats.filter((c) => c === "paid" || c === "inv").length;
                      return (
                        <div className="db-table" key={ti}>
                          <div className="db-table-h">Tafel {ti + 1} <b>{takenHere}/6</b>{guestsHere > 0 && <em> · {guestsHere} genodigd</em>}</div>
                          <div className="db-seats">{seats.map((c, si) => <i key={si} className={c} />)}</div>
                        </div>
                      );
                    })}
                  </div>
                  {(tb.waitlist ?? 0) > 0 && (e.id === "2026-12-20" || (tb.paid ?? 0) >= 24) && <div className="db-wait">⏳ Wachtlijst: <b>{tb.waitlist}</b></div>}
                  {(() => {
                    const pr = ((data as unknown as { plan?: Record<string, { guests: Parameters<typeof toGuest>[0][] }> }).plan ?? {})[e.id];
                    if (!pr || !pr.guests.length) return null;
                    const plan = planTables(pr.guests.map(toGuest));
                    return (
                      <details className="db-plan">
                        <summary>🪑 Voorstel tafelindeling ({plan.length} {plan.length === 1 ? "tafel" : "tafels"})</summary>
                        <p className="db-hint">Op taal, leeftijd (max. ±5 jaar) en een mix van praters en luisteraars. Lees de tafelwensen en schuif zelf als iets beter past.</p>
                        {plan.map((tb, ti) => (
                          <div className="db-plan-t" key={ti}>
                            <b>Tafel {ti + 1} · {LANG_NL[tb.lang]}{tb.ages ? ` · ${tb.ages} jaar` : ""} · {tb.guests.length}/6</b>
                            <ul>{tb.guests.map((g, gi) => <li key={gi}><b>{g.name}</b>{g.age ? `, ${g.age}` : ""}{g.code ? ` · ${g.code}` : ""} · {g.lang === "nl" ? "NL" : g.lang === "en" ? "EN" : "NL/EN"}{g.group && <span style={{ background: "#F9D9DF", color: "#5A0F14", borderRadius: 999, padding: "1px 8px", fontWeight: 700, fontSize: 12, marginLeft: 6 }}>💌 genodigde{(() => { const m = tb.guests.filter((o) => o.group === g.group && o !== g).map((o) => o.name).join(", "); return m ? ` · samen met ${m}` : ""; })()}</span>}{g.tags.length > 0 && <small style={{ color: "#8a6466" }}> · {g.tags.join(", ")}</small>}{g.wish && <em> “{g.wish}”</em>}</li>)}</ul>
                            {tb.notes.length > 0 && <p className="db-plan-n">Let op: {tb.notes.join(" · ")}</p>}
                          </div>
                        ))}
                      </details>
                    );
                  })()}
                  {!e.soldOut && <div className="db-ev-btns">{open < e.tables.length ? `Tafel ${open + 1} gaat vanzelf open zodra tafel ${open} vol is.` : "Alle tafels zijn open."}</div>}
                </div>
              );
            })}
          </div>

          <div className="db-grid">
            <Card title="Waar komen bezoekers vandaan" hint="Via welke app of site ze op je website kwamen"><Donut rows={sources} empty="Nog geen bezoekers" /></Card>
            <Card title="Hoe vonden aanmelders je" hint="Wat ze zelf invulden bij het aanmelden"><Donut rows={found} empty="Nog geen aanmeldingen" /></Card>
            <Card title="Bezoekers" hint="Hoeveel mensen je website bezochten. Kies hierboven de periode, en hier per dag, week, maand of jaar." wide>
              <VisitorsChart byDay={byDay} />
            </Card>
            <Card title="Van bezoeker naar aanmelding" hint="Elke stap laat zien hoeveel mensen nog meedoen. Waar het grootste verschil zit, haken de meeste mensen af." wide>
              <div className="db-steps">
                {steps.map(([k, v], i) => (
                  <div key={k} className="db-step">
                    <div className="db-step-t"><b>{v ?? 0}</b> {k}{i > 0 && <em>{pct(v, steps[i - 1][1])}% van de stap ervoor</em>}</div>
                    <div className="db-track"><span style={{ width: `${Math.max(2, pct(v, f.visit || 1))}%`, background: PALETTE[i] }} /></div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>);
      })()}

      {(data.referrals || []).length > 0 && (
        <div className="db-advice db-partners">
          <h3>Vriendinnen meegenomen 👯</h3>
          <p className="db-hint">Groepjes via de vriendinnenkorting. ✓ = betaald. "Samen" betekent: ze willen gegarandeerd aan één tafel.</p>
          {data.referrals.map((r: any, i: number) => <p key={i}><b>{r.event_id}</b> · {r.inviter} · {r.pct}% · {r.together ? "samen aan tafel" : "mag verdeeld"}<br /><small>{r.joined || "nog niemand betaald"}</small></p>)}
        </div>
      )}

      {(data.priority || []).length > 0 && (
        <div className="db-advice db-partners">
          <h3>Eerst mailen bij nieuwe data ⏳</h3>
          <p className="db-hint">Deze meiden stonden op de wachtlijst en kregen geen plek. Zodra je nieuwe data online zet, mail je hen als eerste.</p>
          <p>{data.priority.length} meiden · <a className="db-toggle" href={gmail({ bcc: data.priority.map((p: any) => p.email).join(","), su: "Nieuwe data! Jij hoort het als eerste ☕", body: "Hoi!\n\nJe stond op de wachtlijst, dus jij hoort het als eerste: de nieuwe data staan online. Kies je tafel via womensmeetupsinamsterdam.com voordat we ze op Instagram zetten.\n\nLiefs,\nBoanna" })} target="_blank" rel="noopener">Open mail (BCC) ✉️</a></p>
          <small>{data.priority.map((p: any) => `${p.name} (${p.event_id})`).join(" · ")}</small>
        </div>
      )}

      {(data.photos || []).length > 0 && (
        <div className="db-advice db-partners">
          <h3>Wie komt er? 🪑</h3>
          <p className="db-hint">Per meetup: leeftijd, persoonlijkheidstype uit de quiz, taal en hobby's. Handig om de tafels in te delen. 💳 = betaald, 🎉 = jouw eigen gast (match-quiz), ⏳ = wachtlijst, % = vriendinnenkorting.</p>
          {Array.from(new Set(data.photos.map((p: any) => p.event_id))).map((ev: any) => {
            const list = data.photos.filter((p: any) => p.event_id === ev);
            const TYPES: Record<string, string> = { chatter: "Kletskous", connector: "Verbinder", explorer: "Ontdekker", listener: "Luisteraar" };
            return <div key={ev} style={{ marginBottom: 14 }}><b>{ev}</b>
              <ul className="db-list">{list.map((p: any, i: number) => (
                <li key={i}>{p.launch ? "🎉" : p.waitlist ? "⏳" : p.paid ? "💳" : "·"} <b>{p.name}</b>{p.age ? `, ${p.age}` : ""} · {TYPES[p.personality] ?? p.personality ?? "?"} · {p.language}{p.discount_pct ? ` · ${p.discount_pct}%` : ""}{p.field ? ` · ${p.field}` : ""}{p.hobbies ? <><br /><small>{p.hobbies}</small></> : null}{p.wish ? <><br /><small><i>Wens: {p.wish}</i></small></> : null}</li>
              ))}</ul></div>;
          })}
        </div>
      )}

      <NewsStats news={data.news} />

      {(data.contacts || []).length > 0 && (
        <div className="db-advice db-partners">
          <h3>Berichten via het contactformulier ✉️</h3>
          <ul className="db-list">
            {data.contacts.map((c: any) => (
              <li key={c.id}>
                <b>{c.name}</b> · {TOPIC_NAMES[c.topic] ?? c.topic} <small>({new Date(c.created_at).toLocaleDateString("nl-NL")}{c.lang === "en" ? ", Engels" : ""})</small><br />
                <em>&ldquo;{c.message}&rdquo;</em><br />
                <a className="db-toggle" href={gmail({ to: c.email, su: c.lang === "en" ? "Re: your message to Women's Meetups" : "Re: je bericht aan Women's Meetups", body: `\n\n\n> ${String(c.message ?? "").split("\n").join("\n> ")}` })} target="_blank" rel="noopener">Beantwoorden ({c.email})</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(data.partners || []).length > 0 && (
        <div className="db-advice db-partners">
          <h3>Cafés die willen samenwerken ☕</h3>
          <ul className="db-list">
            {data.partners.map((p: any) => (
              <li key={p.id}>
                <b>{p.cafe}</b>{p.neighbourhood ? ` · ${p.neighbourhood}` : ""} · {PKG_NAMES[p.package] ?? p.package} <small>({new Date(p.created_at).toLocaleDateString("nl-NL")})</small><br />
                {p.contact} · <a href={gmail({ to: p.email })} target="_blank" rel="noopener">{p.email}</a>{p.phone ? ` · ${p.phone}` : ""}{p.link ? <> · <a href={p.link.startsWith("http") ? p.link : `https://${p.link}`} target="_blank" rel="noopener">{p.link}</a></> : null}
                {p.message && <><br /><em>&ldquo;{p.message}&rdquo;</em></>}
                <br /><a className="db-toggle" href={gmail({ to: p.email, su: partnerMail(p.lang === "en" ? "en" : "nl").subject, body: partnerMailText(p.lang === "en" ? "en" : "nl", p.contact) })} target="_blank" rel="noopener">Open mail met prijzen ✉️</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PhotoInbox pw={pw} />

      <details className="db-more">
        <summary>Meer cijfers bekijken ▾</summary>
      <div className="db-grid">
        <Card title="Waar blijven ze hangen" hint="Gemiddelde seconden per sectie"><Bars data={sections} unit="s" /></Card>
        <Card title="Hoe ver scrollen ze" hint="Aantal bezoekers dat zover kwam"><Bars data={Object.fromEntries(Object.entries(data.scroll || {}).map(([k, v]) => [`${k}%`, v as number]))} /></Card>
        <Card title="Waar klikken ze op"><Bars data={(data.clicks || []).filter((x: any) => !String(x.label).startsWith("links:")).map((x: any) => [x.label, x.n])} /></Card>
        <Card title="🔗 Linktree (/links)" hint="Kliks op je linkpagina"><Bars data={(data.clicks || []).filter((x: any) => String(x.label).startsWith("links:")).map((x: any) => [String(x.label).slice(6), x.n])} /></Card>
        <Card title="Waar komen ze vandaan"><Bars data={(data.referrers || []).map((x: any) => [x.r, x.n])} /></Card>
        <Card title="Apparaat"><Bars data={data.by_device} names={{ mobile: "Telefoon", tablet: "Tablet", desktop: "Laptop" }} /></Card>
        <Card title="Taal van de site"><Bars data={data.by_lang} names={{ nl: "Nederlands (.nl)", en: "Engels (.com)" }} /></Card>
        {Object.keys(data.experiments || {}).length ? Object.entries((data.experiments || {}) as Record<string, ExpSlot>).map(([slot, t]) => (
          <Card key={slot} title={`Test: ${slot}${t.lang ? ` (alleen ${t.lang.toUpperCase()})` : ""}`} hint={`% aanmeldingen per variant, sinds ${String(t.started || "").slice(0, 10)}`}>
            <Bars data={(t.variants || []).map((e) => [`Variant ${e.variant} (${e.visitors} bez.)`, pct(e.submitted, e.visitors)])} unit="%" />
          </Card>
        )) : (
          <Card title="Knoptest bovenaan" hint="% aanmeldingen per variant">
            <Bars data={exp.map((e) => [`Variant ${e.variant} (${e.visitors} bez.)`, pct(e.submitted, e.visitors)])} unit="%" />
          </Card>
        )}

        <h2 className="db-sub">Google (.nl en .com samen)</h2>
        <Card title="Voor Google" hint="Wat Google van je site te zien krijgt" wide>
          <ul className="db-list">
            <li>Sitemap (lijst van al je pagina&apos;s): <a href="https://womensmeetupsinamsterdam.nl/sitemap.xml" target="_blank" rel="noopener">.nl</a> · <a href="https://womensmeetupsinamsterdam.com/sitemap.xml" target="_blank" rel="noopener">.com</a></li>
            <li>Robots.txt (wat Google wel en niet mag bekijken): <a href="https://womensmeetupsinamsterdam.nl/robots.txt" target="_blank" rel="noopener">.nl</a> · <a href="https://womensmeetupsinamsterdam.com/robots.txt" target="_blank" rel="noopener">.com</a></li>
            <li>Dit dashboard en het reviewformulier staan op &quot;niet indexeren&quot;, dus die vindt niemand via Google.</li>
            <li><a href="https://search.google.com/search-console" target="_blank" rel="noopener">Open Search Console</a></li>
          </ul>
        </Card>
        {!data.google?.connected ? (
          <Card title="Google-zoekwoorden" wide><p className="db-empty">Nog niet gekoppeld. Zodra de Google-sleutel in Vercel staat, zie je hier waar meiden op zoeken.</p></Card>
        ) : (
          <>
            <Card title="In Google" hint="Google loopt ongeveer 2 dagen achter">
              <ul className="db-list">
                <li>Keer gezien: <b>{data.google.totals.impressions}</b></li>
                <li>Kliks naar je site: <b>{data.google.totals.clicks}</b></li>
                <li>Gemiddelde plek: <b>{data.google.totals.position || "-"}</b></li>
                {Object.entries(data.google.by_lang || {}).map(([l, v]: any) => <li key={l}>{l === "nl" ? "Nederlands (.nl)" : "Engels (.com)"}: <b>{v.clicks}</b> kliks, {v.impressions}x gezien</li>)}
              </ul>
            </Card>
            <Card title="Welke pagina's Google laat zien"><Bars data={(data.google.pages || []).map((p: any) => [p.page || "/", p.impressions])} /></Card>
            <Card title="Waar zoeken ze op" hint="Zoekwoord · keer gezien · kliks · plek in Google" wide>
              {(data.google.queries || []).length ? (
                <table className="db-table"><thead><tr><th>Zoekwoord</th><th>Gezien</th><th>Kliks</th><th>Plek</th><th>Site</th></tr></thead>
                  <tbody>{data.google.queries.map((q: any) => <tr key={q.q}><td>{q.q}</td><td>{q.impressions}</td><td>{q.clicks}</td><td>{q.position}</td><td>{q.lang}</td></tr>)}</tbody></table>
              ) : <p className="db-empty">Nog geen zoekwoorden. Een nieuwe site heeft vaak een paar weken nodig.</p>}
            </Card>
          </>
        )}

        <h2 className="db-sub">Formulier en keuzes</h2>
        <Card title="Tot welk veld komen ze" hint="Aantal meiden dat dit veld aanklikte"><Bars data={x.fields_reached} names={FIELD_NAMES} /></Card>
        <Card title="Waar stoppen ze" hint="Laatste veld van wie begon maar niet afrondde"><Bars data={x.dropoff_field} names={FIELD_NAMES} /></Card>
        <Card title="Aanmelden per apparaat" hint="% bezoekers dat zich aanmeldt"><Bars data={(x.conv_device || []).map((d: any) => [`${({ mobile: "Telefoon", tablet: "Tablet", desktop: "Laptop" } as Record<string, string>)[d.device] ?? d.device} (${d.visitors})`, pct(d.submitted, d.visitors)])} unit="%" /></Card>
        <Card title="Aanmelden per bron" hint="% bezoekers dat zich aanmeldt"><Bars data={(x.conv_ref || []).map((d: any) => [`${d.r} (${d.visitors})`, pct(d.submitted, d.visitors)])} unit="%" /></Card>
        <Card title="Welke vragen klikken ze open"><Bars data={(x.faq_opened || []).map((d: any) => [d.label.replace(/^faq:/, ""), d.n])} /></Card>
        <Card title="Campagnelinks (utm)" hint="Bijv. je Instagram-bio"><Bars data={x.utm} /></Card>
        <Card title="Per datum" hint="Stoelen en wachtlijst"><Bars data={(x.events || []).flatMap((e: any) => [[`${e.event_id} stoelen`, e.seats], [`${e.event_id} wachtlijst`, e.waitlist]])} /></Card>
        <Card title="Kleine dingen">
          <ul className="db-list">
            <li>Tijd tot aanmelding (mediaan): <b>{x.median_secs_to_submit ? `${Math.round(x.median_secs_to_submit / 60)} min` : "-"}</b></li>
            <li>Kaartjes geschud: <b>{x.cards_shuffled ?? 0}</b></li>
            <li>Taal gewisseld: <b>{x.lang_switch ?? 0}</b></li>
            <li>Meiden die vaker boekten: <b>{x.repeat_signups ?? 0}</b></li>
          </ul>
        </Card>

        <h2 className="db-sub">Wie komen er</h2>
        <Card title="Type (quiz)"><Bars data={s.by_type} names={TYPE_NAMES} /></Card>
        <Card title="Leeftijd"><Bars data={s.by_age} /></Card>
        <Card title="Buurt"><Bars data={s.by_hood} /></Card>
        <Card title="Werkveld"><Bars data={s.by_field} /></Card>
        <Card title="Taal aan tafel"><Bars data={s.by_language} /></Card>
        <Card title="Wat ze hopen"><Bars data={s.hoping} /></Card>
        <Card title="Hoe ze je vonden"><Bars data={s.found_via} /></Card>
        <Card title="Formulier makkelijk?"><Bars data={s.form_ease} /></Card>
        <Card title="Met wie ze aan tafel willen" wide>
          {(s.wishes || []).length ? <ul className="db-list">{s.wishes.map((w: string, i: number) => <li key={i}>&ldquo;{w}&rdquo;</li>)}</ul> : <p className="db-empty">Nog geen wensen</p>}
        </Card>

        <h2 className="db-sub">Reviews na de meetup</h2>
        <Card title="Score (1-5)"><Bars data={rv.rating} /></Card>
        <Card title="Klikte het met de tafel?" hint={rv.match_pct != null ? `Gemiddeld ${rv.match_pct}% (reviewformulier)` : undefined}><Bars data={rv.match} names={MATCH_NAMES} /></Card>
        <Card title="Komen ze terug?"><Bars data={rv.again} names={AGAIN_NAMES} /></Card>
        <Card title="Het leukst"><Bars data={rv.best} names={BEST_NAMES} /></Card>
        <Card title="Zinnetjes" hint="Zet aan wat op de website mag (alleen als zij toestemming gaven)" wide>
          {(rv.comments || []).length ? (
            <ul className="db-list">
              {rv.comments.map((c: any) => (
                <li key={c.id}>
                  &ldquo;{c.comment}&rdquo; <small>{c.first_name}{c.rating ? ` · ${c.rating}/5` : ""}{c.anonymous ? " (anoniem)" : ""}{c.match_pct != null ? ` · klik ${c.match_pct}%` : ""}{c.event_id ? ` · ${c.event_id}` : ""}{c.source ? ` · via ${c.source}` : ""}{c.best_other ? ` · leukst: ${c.best_other}` : ""}</small>
                  {c.quote_ok ? <button className="db-toggle" aria-pressed={c.approved} onClick={() => approve(c.id, !c.approved)}>{c.approved ? "Staat op de site ✓" : "Op de site zetten"}</button> : <small className="db-no"> (geen toestemming)</small>}
                </li>
              ))}
            </ul>
          ) : <p className="db-empty">Nog geen reviews</p>}
        </Card>
      </div>
      </details>

      <div className="db-advice">
        <h3>Wat kun je aanpassen</h3>
        <p className="db-hint">Advies op basis van de cijfers van de afgelopen {days} dagen.</p>
        <ul>{advice(data).map((t, i) => <li key={i} className={`tip-${t.level}`}>{t.text}</li>)}</ul>
      </div>

      <div className="db-insights">
        <h3>Wat valt op</h3>
        <ul>
          {worst ? <li>De grootste afhaak zit bij <b>{worst[0].toLowerCase()}</b>: maar {worst[1]}% gaat door naar die stap.</li> : <li>Nog te weinig bezoekers voor conclusies. Na zo&apos;n 50 bezoekers zie je hier tips.</li>}
          {topSection && <li>Mensen blijven het langst hangen bij <b>{topSection[0]}</b> (gem. {topSection[1]} sec).</li>}
          {exp.length === 2 && <li>Knoptest: variant A {pct(exp.find((e) => e.variant === "A")?.submitted ?? 0, exp.find((e) => e.variant === "A")?.visitors ?? 0)}% vs variant B {pct(exp.find((e) => e.variant === "B")?.submitted ?? 0, exp.find((e) => e.variant === "B")?.visitors ?? 0)}% aanmeldingen.</li>}
          {s.found_via && Object.keys(s.found_via).length > 0 && <li>De meeste meiden vinden je via <b>{Object.entries(s.found_via as Record<string, number>).sort((a, b) => b[1] - a[1])[0][0]}</b>.</li>}
        </ul>
      </div>

      {/* Done on her devices; kept folded away for a new phone, laptop or cleared browser. */}
      <details className="db-owner db-owner-mini">
        <summary>🙈 Nieuw apparaat? Tel je eigen bezoeken niet mee</summary>
        <span>Alleen nodig op een nieuw apparaat of als je je browsergegevens hebt gewist. Open dan beide links één keer op dat apparaat.</span>
        <div>
          <a className="db-toggle" href="https://womensmeetupsinamsterdam.nl/?ikben=boanna" target="_blank" rel="noopener">.nl op dit apparaat</a>
          <a className="db-toggle" href="https://womensmeetupsinamsterdam.com/?ikben=boanna" target="_blank" rel="noopener">.com op dit apparaat</a>
        </div>
      </details>

      </>}
    </main>
  );
}

type Photo = { id: string; event_id: string; may_share: boolean; created_at: string; name: string; url: string; kind?: string; bytes?: number | null };
function PhotoInbox({ pw }: { pw: string }) {
  const [list, setList] = useState<Photo[] | null>(null);
  async function load() {
    const r = await fetch("/api/dashboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, photos: { action: "list" } }) }).catch(() => null);
    const d = r && r.ok ? await r.json().catch(() => null) : null;
    setList(Array.isArray(d?.photos) ? d.photos : []);
  }
  async function del(id: string) {
    if (!window.confirm("Deze foto verwijderen?")) return;
    await fetch("/api/dashboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, photos: { action: "delete", id } }) });
    load();
  }
  useEffect(() => { if (pw) load(); }, [pw]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list) return null;
  return (
    <div className="db-card" style={{ marginBottom: 18 }}>
      <h3>📸 Foto&apos;s en video&apos;s van deelnemers ({list.length})</h3>
      {!list.length ? <p>Nog geen foto&apos;s. Ze komen hier binnen via de knop in de reviewmail.</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
          {list.map((f) => (
            <figure key={f.id} style={{ margin: 0 }}>
              {f.kind === "video" ? <video src={f.url} controls preload="metadata" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 12, background: "#000" }} /> : <a href={f.url} target="_blank" rel="noopener"><img src={f.url} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 12 }} /></a>}
              <figcaption style={{ fontSize: ".8rem", lineHeight: 1.3, marginTop: 4 }}>
                <b>{f.name}</b> · {f.event_id}<br />
                {f.may_share ? "✅ mag op Instagram" : "🔒 alleen voor jou"} · <a href={f.url} download>download</a> · <button type="button" onClick={() => del(f.id)} style={{ background: "none", border: 0, color: "#C2185B", cursor: "pointer", padding: 0 }}>verwijder</button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

const MAIL_KINDS: Record<string, string> = {
  confirm: "Bevestiging na betaling", waitlist: "Wachtlijst-bevestiging", reminder: "Herinnering 1 week voor", details: "Café-details (2 dagen voor)",
  morning: "Goedemorgen-mail", review: "Review (dag erna)", paynudge: "Betaalherinnering", leadnudge: "Formulier afmaken", gift: "Kortingscode (cadeau)", codereminder: "Code: laatste stap", welcome: "Welkomstmail maillijst", newsletter: "Sunday Sips (nieuwsbrief)", persoonlijk: "Persoonlijk berichtje (Mail-agent)",
};
const NEWS_LINKS: Record<string, string> = { book: "Plek boeken", video: "Video / reel", review: "Review", cafetip: "Café-tip", story: "Meetup-verhaal", share: "Doorsturen naar vriendin", community: "Facebook-community", whatsapp: "WhatsApp-community", collab: "Collab (Anne Thaléa)", "collab-img": "Collab-foto", "ig-photos": "Instagram-foto's", "ig-link": "Instagram-link", "f-ig": "Instagram (onderaan)", "f-boanna": "Boanna (onderaan)", "f-fb": "Facebook (onderaan)", "f-linkedin": "LinkedIn", boanna: "Volg Boanna", "boanna-photo": "Foto Boanna", tip2: "Tip 2", tip3: "Tip 3" };
function NewsStats({ news }: { news: any }) {
  if (!news) return null;
  const sb = news.subs || {}, issues: any[] = news.issues || [];
  const SRC: Record<string, string> = { signup: "via aanmelding", footer: "via website", site: "via website", "?": "onbekend" };
  const SEC: Record<string, string> = { top: "Bovenkant", meetups: "Data", join: "Aanmelden", "why-us": "Waarom wij", gallery: "Foto's", host: "Host", faq: "FAQ", how: "Hoe werkt het" };
  const box = { background: "#FBEFF2", borderRadius: 14, padding: "10px 12px", textAlign: "center" as const, minWidth: 0 };
  const big = { fontSize: 24, fontWeight: 800, color: "#6E1018", lineHeight: 1.1 };
  const pill = { background: "#FBEFF2", borderRadius: 99, padding: "3px 10px", fontSize: 13 };
  return (
    <div className="db-advice db-partners" id="nieuwsbrief">
      <h3>Nieuwsbrief: Sunday Sips 💌</h3>
      <p style={{ margin: "0 0 10px", fontSize: 14, opacity: 0.8 }}>Alles over je nieuwsbrief op één plek. We tellen kliks in de mail en wat lezers daarna op de site doen (scrollen, klikken, aanmelden). Zonder cookies of verborgen pixel, dus openen zelf zie je niet.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))", gap: 8, marginBottom: 12 }}>
        <div style={box}><div style={big}>{sb.active ?? 0}</div><small>lezers</small></div>
        <div style={box}><div style={big}>+{sb.new7 ?? 0}</div><small>nieuw deze week</small></div>
        <div style={box}><div style={big}>{sb.unsub ?? 0}</div><small>afgemeld</small></div>
        <div style={box}><div style={big}>{sb.nl ?? 0}/{sb.en ?? 0}</div><small>NL / EN</small></div>
      </div>
      {Object.keys(sb.sources || {}).length > 0 && <p style={{ fontSize: 13, margin: "0 0 8px" }}>Ingeschreven: {Object.entries(sb.sources).map(([k, v]) => `${v} ${SRC[k] || k}`).join(" · ")}</p>}
      {issues.map((n) => {
        const links = Object.entries(n.links || {}).sort((a: any, b: any) => b[1] - a[1]);
        const pct = n.sent ? Math.round((Number(n.clicks) / Number(n.sent)) * 100) : 0;
        const sc = n.scroll || {}, v = Number(n.visitors) || 0;
        const secs = Object.entries(n.sections || {}).sort((a: any, b: any) => b[1] - a[1]).slice(0, 6);
        return (
          <div key={n.send_at} style={{ padding: "12px 0", borderTop: "1px solid rgba(110,16,24,.12)" }}>
            <b>{new Date(n.send_at).toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/Amsterdam" })}</b> · {n.title}
            <div style={{ fontSize: 14, margin: "4px 0 6px" }}>{n.status === "approved" ? "Nog niet verstuurd" : `Verstuurd aan ${n.sent} · ${n.clicks} kliks (${pct}% per mail) · ${n.mobile} op telefoon`}</div>
            {links.length > 0 && <><small><b>Geklikt in de mail</b></small><div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "4px 0 8px" }}>{links.map(([k, x]) => <span key={k} style={pill}>{NEWS_LINKS[k] || k}: <b>{String(x)}</b></span>)}</div></>}
            {n.status !== "approved" && <><small><b>Daarna op de site</b></small>
              <div style={{ fontSize: 14, margin: "4px 0" }}>{v} bezoekers{n.avg_sec ? ` · gem. ${Math.round(n.avg_sec / 6) / 10} min` : ""} · {n.form_start} begonnen met aanmelden · {n.form_submit} aangemeld</div>
              {v > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "4px 0" }}>{["25", "50", "75", "100"].map((m) => <span key={m} style={pill}>{m}% gescrold: <b>{sc[m] || 0}</b></span>)}</div>}
              {secs.length > 0 && <div style={{ fontSize: 13, margin: "4px 0" }}>Bekeken: {secs.map(([k, x]) => `${SEC[k] || k} (${x})`).join(" · ")}</div>}
              {(n.site_clicks || []).length > 0 && <div style={{ fontSize: 13 }}>Aangeklikt op de site: {n.site_clicks.map((c: any) => `${c.l} (${c.n})`).join(" · ")}</div>}</>}
          </div>
        );
      })}
    </div>
  );
}

function MailLog({ mails, subs }: { mails: any[]; subs?: any }) {
  const [kind, setKind] = useState("");
  const [all, setAll] = useState(false);
  const [q, setQ] = useState("");
  const list = mails.filter((m) => (!kind || m.kind === kind) && (!q || `${m.name} ${m.email}`.toLowerCase().includes(q.toLowerCase())));
  const shown = all ? list : list.slice(0, 25);
  const counts = mails.reduce((a: Record<string, number>, m) => ((a[m.kind] = (a[m.kind] || 0) + 1), a), {});
  const dt = (x: string) => new Date(x).toLocaleString("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });
  const ref = (r?: string) => (/^\d{4}-\d{2}-\d{2}$/.test(r || "") ? new Date(r + "T12:00:00").toLocaleDateString("nl-NL", { day: "numeric", month: "short" }) : r || "");
  return (
    <div className="db-advice db-partners">
      <h3>Verzonden mails vanaf hello@ 📬</h3>
      <p style={{ margin: "0 0 10px", fontSize: 14, opacity: 0.8 }}>Alle automatische mails aan deelnemers ({mails.length}). Ze staan niet in je Gmail bij Verzonden, omdat de website ze zelf verstuurt. Antwoorden komen gewoon in je hello@-inbox.</p>
      {subs && <p style={{ margin: "0 0 10px", fontSize: 14 }}>💌 <b>Maillijst: {(subs.footer || 0) + (subs.signups || 0)} meiden</b> ({subs.footer || 0} via de website onderaan, {subs.signups || 0} via het aanmeldformulier).{(subs.recent || []).length > 0 && <> Nieuwste: {(subs.recent || []).slice(0, 5).map((r: any) => r.name || r.email).join(", ")}.</>}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "0 0 12px" }}>
        <select value={kind} onChange={(e) => setKind(e.target.value)} style={{ padding: "6px 10px", borderRadius: 10 }}>
          <option value="">Alle soorten</option>
          {Object.entries(MAIL_KINDS).filter(([k]) => counts[k]).map(([k, v]) => <option key={k} value={k}>{v} ({counts[k]})</option>)}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek op naam of e-mail" style={{ padding: "6px 10px", borderRadius: 10, minWidth: 0, flex: "1 1 160px" }} />
      </div>
      {list.length === 0 ? <p style={{ opacity: 0.7 }}>Nog geen mails gevonden.</p> : (
        <ul className="db-list">
          {shown.map((m, i) => (
            <li key={i}>
              <b>{m.name || "(geen naam)"}</b> · <a href={gmail({ to: m.email })} target="_blank" rel="noopener">{m.email}</a><br />
              <small>{dt(m.at)} · <b>{MAIL_KINDS[m.kind] ?? m.kind}</b>{m.ref ? ` · ${ref(m.ref)}` : ""}{m.subject ? ` · ${m.subject}` : ""}</small>
            </li>
          ))}
        </ul>
      )}
      {list.length > 25 && <button className="db-toggle" onClick={() => setAll(!all)}>{all ? "Toon minder" : `Toon alle ${list.length}`}</button>}
    </div>
  );
}


/* ── Mail centre (own tab) ─────────────────────────────────────────────────────────────────────── */
const CLICK_KEYS: Record<string, string[]> = { newsletter: ["newsletter", "news"], leadnudge: ["leadnudge", "quiznudge"] };
const STATUS: Record<string, [string, string]> = {
  delivered: ["✓ Aangekomen", "#2E7D4F"], opened: ["✓ Geopend", "#2E7D4F"], clicked: ["✓ Geklikt", "#2E7D4F"], sent: ["Onderweg", "#8A6D3B"],
  delivery_delayed: ["⏳ Vertraagd", "#B26A00"], bounced: ["✕ Niet aangekomen", "#B3261E"], complained: ["⚠ Als spam gemarkeerd", "#B3261E"], failed: ["✕ Mislukt", "#B3261E"],
};
const RESULT: Record<string, [string, string]> = {
  paid: ["💳 Daarna betaald", "#2E7D4F"], paid_code: ["💳 Betaald met code", "#2E7D4F"], signed_up: ["📝 Daarna aangemeld", "#2E7D4F"], unsubscribed: ["👋 Afgemeld", "#8A6D3B"],
};
const NUDGE = ["paynudge", "leadnudge", "codereminder"];

function MailCenter({ m2, mails, subs }: { m2: any; mails: any[]; subs?: any }) {
  const [kind, setKind] = useState(""); const [focus, setFocus] = useState(""); const [q, setQ] = useState(""); const [all, setAll] = useState(false);
  if (!m2) return <div className="db-advice db-partners"><p>Even laden… lukt het niet, ververs dan het dashboard.</p><MailLog mails={mails} subs={subs} /></div>;
  const delivery: any[] | null = m2.delivery;
  const byId = new Map<string, any>((delivery || []).map((d) => [d.id, d]));
  const statusOf = (m: any): string => {
    if (m.mstatus) return m.mstatus; // reported by Resend through /api/resend-webhook
    if (!delivery) return "";
    const d = (m.resend_id && byId.get(m.resend_id)) || delivery.find((x) => x.to === String(m.email).toLowerCase() && x.subject === m.subject && Math.abs(new Date(x.at).getTime() - new Date(m.at).getTime()) < 5 * 60_000);
    return d?.status || "";
  };
  const rows: any[] = (m2.mails || []).map((m: any) => ({ ...m, status: statusOf(m) }));
  const clicks = m2.clicks || {};
  const clicksFor = (k: string) => (CLICK_KEYS[k] || [k]).reduce((a, x) => a + Number(clicks[x]?.n || 0), 0);
  const bad = rows.filter((m) => ["bounced", "complained", "failed"].includes(m.status));
  const now = Date.now();
  const stuck = rows.filter((m) => NUDGE.includes(m.kind) && !m.result && !m.next_at && now - new Date(m.at).getTime() > 5 * 86400_000);
  const kinds = Object.keys(MAIL_KINDS).filter((k) => rows.some((m) => m.kind === k));
  const known = rows.filter((m) => m.status);
  const delivered = known.filter((m) => ["delivered", "opened", "clicked"].includes(m.status)).length;
  const results = rows.filter((m) => m.result && m.result !== "unsubscribed").length;
  const totalClicks = Object.values(clicks).reduce((a: number, c: any) => a + Number(c.n || 0), 0);
  const last30 = rows.filter((m) => now - new Date(m.at).getTime() < 30 * 86400_000).length;
  const list = rows.filter((m) => (!kind || m.kind === kind)
    && (!focus || (focus === "bad" ? ["bounced", "complained", "failed"].includes(m.status) : focus === "result" ? !!m.result : focus === "stuck" ? stuck.includes(m) : true))
    && (!q || `${m.name} ${m.email}`.toLowerCase().includes(q.toLowerCase())));
  const shown = all ? list : list.slice(0, 40);
  const dt = (x: string) => new Date(x).toLocaleString("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });
  const day = (x: string) => new Date(x).toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Amsterdam" });
  const chip = (t: string, c: string) => <span className="mc-chip" style={{ color: c, borderColor: c }}>{t}</span>;
  let lastDay = "";
  return (<>
    <div className="db-kpis db-kpis-color">
      <div className="k1"><small>📬 Verstuurd</small><b>{rows.length}</b><em>{last30} in de afgelopen 30 dagen</em></div>
      <div className="k2"><small>✓ Aangekomen</small><b>{known.length ? `${Math.round((delivered / known.length) * 100)}%` : "–"}</b><em>{known.length ? `van de ${known.length} mails met een status` : "wordt bijgehouden zodra de koppeling met Resend aan staat"}</em></div>
      <div className="k3"><small>👆 Kliks</small><b>{totalClicks}</b><em>op knoppen in je mails</em></div>
      <div className="k4"><small>💳 Resultaat</small><b>{results}</b><em>keer daarna betaald of aangemeld</em></div>
    </div>

    {(bad.length > 0 || stuck.length > 0) && (
      <div className="db-advice mc-attn">
        <h3>Even aandacht 👀</h3>
        <ul>
          {bad.map((m, i) => <li key={"b" + i}><b>{m.name || m.email}</b> · {MAIL_KINDS[m.kind] ?? m.kind} is <b>niet aangekomen</b> ({STATUS[m.status]?.[0] ?? m.status}). Klopt het e-mailadres <a href={gmail({ to: m.email })} target="_blank" rel="noopener">{m.email}</a>? Stuur haar anders even een appje.</li>)}
          {stuck.slice(0, 8).map((m, i) => <li key={"s" + i}><b>{m.name || m.email}</b> kreeg {dt(m.at)} de laatste {(MAIL_KINDS[m.kind] ?? m.kind).toLowerCase()}, maar deed daarna niets. Er gaat geen herinnering meer; misschien een persoonlijk berichtje?</li>)}
        </ul>
      </div>
    )}

    <div className="db-advice db-partners">
      <h3>Per soort mail</h3>
      <p className="db-hint">Wat ging er uit, hoeveel werd erop geklikt en wat gebeurde er daarna. Tik op een soort om alleen die mails te zien.</p>
      <div className="mc-kinds">
        {kinds.map((k) => {
          const r = rows.filter((m) => m.kind === k); const ok = r.filter((m) => m.result && m.result !== "unsubscribed").length;
          const bounced = r.filter((m) => ["bounced", "complained", "failed"].includes(m.status)).length; const c = clicksFor(k);
          return (
            <button key={k} className={`mc-kind${kind === k ? " on" : ""}`} onClick={() => setKind(kind === k ? "" : k)}>
              <b>{MAIL_KINDS[k]}</b>
              <span>{r.length}× verstuurd{c ? ` · ${c} kliks` : ""}</span>
              {(ok > 0 || NUDGE.includes(k) || k === "waitlist") && <span>{ok} daarna betaald/aangemeld</span>}
              {bounced > 0 && <span style={{ color: "#B3261E" }}>{bounced} niet aangekomen</span>}
              <small>laatst: {dt(r[0].at)}</small>
            </button>
          );
        })}
      </div>
    </div>

    <div className="db-advice db-partners">
      <h3>Tijdlijn</h3>
      <p className="db-hint">Elke mail met wanneer hij ging, of hij aankwam, wat er daarna gebeurde en of er een herinnering op volgde. Antwoorden van meiden staan in je hello@-inbox in Gmail.</p>
      {subs && <p style={{ margin: "0 0 10px", fontSize: 14 }}>💌 <b>Maillijst: {(subs.footer || 0) + (subs.signups || 0)} meiden</b> ({subs.footer || 0} via de website onderaan, {subs.signups || 0} via het aanmeldformulier).</p>}
      <div className="mc-filters">
        <select value={kind} onChange={(e) => setKind(e.target.value)}><option value="">Alle soorten</option>{kinds.map((k) => <option key={k} value={k}>{MAIL_KINDS[k]}</option>)}</select>
        <select value={focus} onChange={(e) => setFocus(e.target.value)}>
          <option value="">Alles</option><option value="result">Met resultaat</option><option value="bad">Niet aangekomen</option><option value="stuck">Geen reactie, geen opvolging</option>
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek op naam of e-mail" />
      </div>
      {list.length === 0 ? <p style={{ opacity: 0.7 }}>Geen mails gevonden.</p> : (
        <ul className="mc-list">
          {shown.map((m, i) => {
            const d = day(m.at); const head = d !== lastDay; lastDay = d;
            const st = STATUS[m.status]; const res = RESULT[m.result];
            return (<li key={i}>
              {head && <div className="mc-day">{d}</div>}
              <div className="mc-row">
                <div className="mc-who"><b>{m.name || "(geen naam)"}</b> <a href={gmail({ to: m.email })} target="_blank" rel="noopener">{m.email}</a></div>
                <div className="mc-what">{new Date(m.at).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" })} · <b>{MAIL_KINDS[m.kind] ?? m.kind}</b>{m.subject ? ` · ${m.subject}` : ""}</div>
                <div className="mc-chips">
                  {st ? chip(st[0], st[1]) : chip("Status nog onbekend", "#8a7f79")}
                  {res && chip(res[0], res[1])}
                  {m.next_at && chip(`↪ Herinnering ${dt(m.next_at)}`, "#6E1018")}
                  {NUDGE.includes(m.kind) && !m.result && !m.next_at && now - new Date(m.at).getTime() > 5 * 86400_000 && chip("Laatste herinnering, geen reactie", "#8a7f79")}
                </div>
              </div>
            </li>);
          })}
        </ul>
      )}
      {list.length > 40 && <button className="db-toggle" onClick={() => setAll(!all)}>{all ? "Toon minder" : `Toon alle ${list.length}`}</button>}
    </div>

  </>);
}

/* ── Agents (own tab): what each agent does, and everything waiting for Boanna's yes ───────────── */
const PLATFORM: Record<string, string> = { tiktok: "TikTok", facebook: "Facebook", linkedin: "LinkedIn", whatsapp: "WhatsApp", instagram: "Instagram", intern: "Intern", mail: "Mail" };
const ITEM_STATUS: Record<string, string> = { klaar: "Wacht op jou", goedgekeurd: "Goedgekeurd, wordt geplaatst", geplaatst: "Geplaatst", afgewezen: "Afgewezen", gedaan: "Zelf gedaan", fout: "Mislukt" };

const HIDDEN_ITEM = (i: any) => ["mail", "verzenden", "gemaild"].includes(i.status) || (i.kind === "info" && ["cijfers", "conversie"].includes(i.agent));

export function Agents({ a, pw, reload }: { a: any; pw: string; reload: () => void }) {
  const [busy, setBusy] = useState<Record<number, string>>({});
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState<number | null>(null);
  if (!a) return <div className="db-advice db-partners"><p>Even laden… lukt het niet, ververs dan het dashboard.</p></div>;
  // Overzichtjes (info) van Cijfers en Conversie gaan sinds 30 dec 2026 in de weekmail aan Boanna, niet meer in het dashboard.
  const agents: any[] = a.agents || []; const items: any[] = (a.items || []).filter((i: any) => !HIDDEN_ITEM(i));
  const byKey = new Map(agents.map((g) => [g.key, g]));
  const auto = items.filter((i) => i.status === "klaar" && i.platform === "whatsapp" && i.wa_group);
  const waiting = items.filter((i) => i.status === "klaar" && !auto.includes(i));
  const wa = a.wa || {}; const waNames: Record<string, string> = wa.groups || {};
  const waAge = wa.last_seen_at ? (Date.now() - new Date(wa.last_seen_at).getTime()) / 36e5 : 999;
  const done = items.filter((i) => i.status !== "klaar");
  // "Wacht op jou" grouped per agent (in dashboard order); within an agent per platform (e.g. Social media: Facebook, LinkedIn, Instagram, TikTok).
  const groups = agents.map((g) => ({ g, list: waiting.filter((i) => i.agent === g.key) })).filter((x) => x.list.length);
  const orphans = waiting.filter((i) => !byKey.has(i.agent));
  if (orphans.length) groups.push({ g: { key: "_", name: "Overig", emoji: "📌" }, list: orphans });
  async function act(id: number, action: string) {
    if (busy[id]) return; // never twice
    setBusy((b) => ({ ...b, [id]: action }));
    await fetch("/api/dashboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, agent: { id, action, body: edits[id] } }) }).catch(() => null);
    reload();
    setBusy((b) => { const c = { ...b }; delete c[id]; return c; });
  }
  async function copy(i: any) {
    try { await navigator.clipboard.writeText(edits[i.id] ?? i.body); setCopied(i.id); setTimeout(() => setCopied(null), 1800); } catch {}
  }
  const dt = (x?: string) => x ? new Date(x).toLocaleString("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }) : "";
  return (
    <div className="ag">
      <section className="db-card wide">
        <h3>Wacht op jou {waiting.length ? `(${waiting.length})` : ""}</h3>
        <p className="db-hint">Alles wat de agents klaarzetten komt hier. Niets gaat naar buiten zonder jouw goedkeuring.</p>
        {!waiting.length && <p className="ag-empty">Alles is bij ☕ Er staat niets klaar.</p>}
        {groups.map(({ g, list }) => { const plats = Array.from(new Set(list.map((i) => i.platform))); return (
          <div className="ag-group" key={g.key}>
            <h4 className="ag-group-h">{g.emoji} {g.name} <span className="ag-chip">{list.length}</span></h4>
            {plats.map((p) => (
              <div key={p}>
                {plats.length > 1 && <p className="ag-plat">{PLATFORM[p] ?? p}</p>}
                {list.filter((i) => i.platform === p).map((i) => (
                <article className="ag-item" key={i.id}>
            <div className="ag-item-h"><span>{g?.emoji} {g?.name}</span><b className="ag-chip">{PLATFORM[i.platform] ?? i.platform}</b>{i.plan_at && <em>gepland {dt(i.plan_at)}</em>}</div>
            {i.title && <h4>{i.title}</h4>}
            {i.kind === "mail" && i.mail_to && <p className="ag-link">Aan: {i.mail_name} &lt;{i.mail_to}&gt;{i.mail_subject ? <> · Onderwerp: <b>{i.mail_subject}</b></> : null}</p>}
            <div className="ag-body">
              {i.image_url && <img src={i.image_url} alt="" loading="lazy" />}
              <textarea value={edits[i.id] ?? i.body} onChange={(e) => setEdits((x) => ({ ...x, [i.id]: e.target.value }))} rows={8} aria-label="Tekst" />
            </div>
            {i.note && i.status === "klaar" && <p className="ag-link">{i.note}</p>}
            {i.target_url && <p className="ag-link">Bij: <a href={i.target_url} target="_blank" rel="noopener">{i.target_url}</a></p>}
            <div className="ag-btns">
              <button className="ag-ok" disabled={!!busy[i.id]} onClick={() => act(i.id, "goedkeuren")}>{busy[i.id] === "goedkeuren" ? "even laden…" : i.kind === "mail" ? "✓ Goedkeuren en versturen" : i.kind === "info" ? "✓ Gelezen" : i.kind === "whatsapp" || i.kind === "zelf" ? "✓ Zelf gedaan" : "✓ Goedkeuren en plaatsen"}</button>
              <button disabled={!!busy[i.id]} onClick={() => copy(i)}>{copied === i.id ? "Gekopieerd ✓" : "Kopieer tekst"}</button>
              {i.kind !== "whatsapp" && i.kind !== "zelf" && i.kind !== "info" && i.kind !== "mail" && <button disabled={!!busy[i.id]} onClick={() => act(i.id, "gedaan")}>{busy[i.id] === "gedaan" ? "even laden…" : "Zelf geplaatst"}</button>}
              <button className="ag-no" disabled={!!busy[i.id]} onClick={() => act(i.id, "afwijzen")}>{busy[i.id] === "afwijzen" ? "even laden…" : "Afwijzen"}</button>
            </div>
          </article>
                ))}
              </div>
            ))}
          </div>
        ); })}
      </section>

      <section className="db-card wide">
        <h3>📲 Gaat vanzelf in WhatsApp {auto.length ? `(${auto.length})` : ""}</h3>
        <p className="db-hint">Deze appjes verstuurt je Mac zelf via je Business-nummer (elke 15 min). Pas de tekst aan of zet hem stop vóór de tijd.</p>
        <p className={waAge < 24 ? "ag-yes" : "ag-not"}>{waAge < 24 ? "✓" : "✕"} Verstuurder op je Mac: {wa.last_seen_at ? `laatst actief ${dt(wa.last_seen_at)}` : "nog nooit actief"}{waAge >= 24 ? " · staat je Mac aan en open?" : ""}</p>
        {Array.isArray(wa.map) && wa.map.length > 0 && <p className="ag-link">Vaste tijden: {wa.map.map((m: any) => `${m.name} ${String(m.hour).padStart(2, "0")}:00`).join(" · ")}</p>}
        {!auto.length && <p className="ag-empty">Er staat nu niets gepland ☕</p>}
        {auto.map((i) => (
          <article className="ag-item" key={i.id}>
            <div className="ag-item-h"><span>{waNames[i.wa_group] ?? i.wa_group}</span><b className="ag-chip">WhatsApp</b>{i.plan_at && <em>gaat {dt(i.plan_at)}</em>}</div>
            {i.title && <h4>{i.title}</h4>}
            <div className="ag-body"><textarea value={edits[i.id] ?? i.body} onChange={(e) => setEdits((x) => ({ ...x, [i.id]: e.target.value }))} rows={8} aria-label="Tekst" /></div>
            {i.wa_error && <p className="ag-not">Lukte nog niet ({i.wa_attempts}x): {i.wa_error}</p>}
            <div className="ag-btns">
              {edits[i.id] !== undefined && edits[i.id] !== i.body && <button className="ag-ok" disabled={!!busy[i.id]} onClick={() => act(i.id, "bewerken")}>{busy[i.id] === "bewerken" ? "even laden…" : "✓ Tekst opslaan"}</button>}
              <button disabled={!!busy[i.id]} onClick={() => copy(i)}>{copied === i.id ? "Gekopieerd ✓" : "Kopieer tekst"}</button>
              <button className="ag-no" disabled={!!busy[i.id]} onClick={() => act(i.id, "afwijzen")}>{busy[i.id] === "afwijzen" ? "even laden…" : "Niet versturen"}</button>
            </div>
          </article>
        ))}
      </section>

      <section className="db-card wide">
        <h3>Je agents</h3>
        <p className="db-hint">Wat elke agent doet, wat hij wel en niet mag, en wanneer hij werkt.</p>
        <div className="ag-grid">
          {agents.map((g) => (
            <div className={`ag-agent s-${String(g.status).replace(/\s+/g, "-")}`} key={g.key}>
              <div className="ag-agent-h"><span className="ag-emoji">{g.emoji}</span><div><b>{g.name}</b><small>{g.schedule}</small></div><i className="ag-chip">{g.status}</i></div>
              <p>{g.concept}</p>
              {g.can_do && <p className="ag-yes">✓ {g.can_do}</p>}
              {g.cannot_do && <p className="ag-not">✕ {g.cannot_do}</p>}
              {Array.isArray(g.subs) && g.subs.length > 0 && <details className="ag-subs"><summary>Bekijk de {g.subs.length} onderdelen</summary><ul>{g.subs.map((x: any) => <li key={x.n}><b>{x.e} {x.n}{(() => { const n = waiting.filter((i) => i.agent === g.key && (PLATFORM[i.platform] ?? i.platform) === x.n).length; return n ? <span className="ag-chip"> {n} wacht</span> : null; })()}</b> {x.t}</li>)}</ul></details>}
              {g.last_run_at && <p className="ag-last">Laatst: {dt(g.last_run_at)}{g.last_note ? ` · ${g.last_note}` : ""}</p>}
            </div>
          ))}
        </div>
      </section>

      {done.length > 0 && <section className="db-card wide">
        <h3>Afgelopen 2 weken</h3>
        <ul className="ag-log">{done.map((i) => <li key={i.id}><span>{byKey.get(i.agent)?.emoji} {i.title || i.body.slice(0, 60)}</span><b className="ag-chip">{PLATFORM[i.platform] ?? i.platform}</b><em>{i.status === "geplaatst" && i.wa_group ? `Vanzelf verstuurd in ${waNames[i.wa_group] ?? "WhatsApp"}` : ITEM_STATUS[i.status] ?? i.status}{i.status === "fout" && i.wa_error ? ` (${i.wa_error.slice(0, 80)})` : ""}{i.posted_url ? <> · <a href={i.posted_url} target="_blank" rel="noopener">bekijk</a></> : null} · {dt(i.posted_at || i.decided_at || i.created_at)}</em></li>)}</ul>
      </section>}
    </div>
  );
}
