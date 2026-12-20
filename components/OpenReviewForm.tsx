"use client";

import { useState } from "react";

type L = "nl" | "en";
const T = {
  nl: {
    h: "Hoe was je tafel? 💌", p: "Fijn dat je erbij was! Vertel ons hoe het was, dan maken we elke tafel nog leuker.",
    name: "Je voornaam", ev: "Bij welke meetup was je?", rate: "Hoe vond je het?", match: "Klikte het met de meiden aan tafel?",
    m: { 3: "Helemaal", 2: "Best wel", 1: "Niet echt" }, again: "Kom je nog eens?", a: { yes: "Zeker", maybe: "Misschien", no: "Nee" },
    best: "Wat was het leukst?", b: { people: "De meiden", cards: "De kaartjes", cafe: "Het café", vibe: "De sfeer" },
    c: "Wil je nog iets kwijt?", ph: "Wat maakte het leuk, of wat kan beter?", ok: "Mijn tekst mag (met alleen mijn voornaam) op de website.",
    send: "Versturen", busy: "Even laden…", done: "Dankjewel! Je review is ontvangen 🤍 Tot de volgende tafel ☕", err: "Dat lukte niet. Vul je naam en een cijfer in en probeer het nog eens.",
    back: "Naar de website",
  },
  en: {
    h: "How was your table? 💌", p: "So glad you joined! Tell us how it was, so we can make every table even better.",
    name: "Your first name", ev: "Which meetup did you join?", rate: "How did you like it?", match: "Did you click with the women at your table?",
    m: { 3: "Totally", 2: "Pretty much", 1: "Not really" }, again: "Will you come again?", a: { yes: "Definitely", maybe: "Maybe", no: "No" },
    best: "What did you like most?", b: { people: "The women", cards: "The cards", cafe: "The café", vibe: "The vibe" },
    c: "Anything else?", ph: "What made it great, or what could be better?", ok: "My words may appear on the website (first name only).",
    send: "Send", busy: "Sending…", done: "Thank you! Your review is in 🤍 See you at the next table ☕", err: "That didn't work. Fill in your name and a rating and try again.",
    back: "To the website",
  },
} as const;

export default function OpenReviewForm({ lang, events, src }: { lang: L; events: { id: string; label: string }[]; src: string }) {
  const t = T[lang];
  const [f, setF] = useState<Record<string, string>>({ event: events[0]?.id ?? "" });
  const [ok, setOk] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }));
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return; // never twice
    const hp = (e.currentTarget.elements.namedItem("website") as HTMLInputElement)?.value || "";
    setState("busy");
    const r = await fetch("/api/review-open", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, quote_ok: ok, src, website: hp }) }).catch(() => null);
    setState(r && r.ok ? "done" : "err");
  }
  const Chips = ({ k, opts }: { k: string; opts: Record<string, string> }) => (
    <div className="orv-chips">{Object.entries(opts).map(([v, l]) => (
      <button type="button" key={v} className={f[k] === v ? "on" : ""} aria-pressed={f[k] === v} onClick={() => set(k, f[k] === v ? "" : v)}>{l}</button>
    ))}</div>
  );
  return (
    <div className="orv">
      <h1 className="display">{t.h}</h1>
      {state === "done" ? <p className="orv-done">{t.done}</p> : (
        <form onSubmit={send}>
          <p>{t.p}</p>
          <label>{t.name}<input required maxLength={40} value={f.name || ""} onChange={(e) => set("name", e.target.value)} autoComplete="given-name" /></label>
          {events.length > 0 && <label>{t.ev}<select value={f.event} onChange={(e) => set("event", e.target.value)}>{events.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}</select></label>}
          <div className="orv-q">{t.rate}<div className="orv-stars">{[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} aria-label={`${n}/5`} className={Number(f.rating) >= n ? "on" : ""} onClick={() => set("rating", String(n))}>♥</button>
          ))}</div></div>
          <div className="orv-q">{t.match}<Chips k="match" opts={t.m} /></div>
          <div className="orv-q">{t.again}<Chips k="again" opts={t.a} /></div>
          <div className="orv-q">{t.best}<Chips k="best" opts={t.b} /></div>
          <label>{t.c}<textarea rows={4} maxLength={600} placeholder={t.ph} value={f.comment || ""} onChange={(e) => set("comment", e.target.value)} /></label>
          <label className="orv-ok"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> {t.ok}</label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
          <button className="btn btn-wine" type="submit" disabled={state === "busy"}>{state === "busy" ? t.busy : t.send}</button>
          {state === "err" && <p className="orv-err">{t.err}</p>}
        </form>
      )}
      <p className="orv-back"><a href={lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com"}>{t.back} →</a></p>
    </div>
  );
}
