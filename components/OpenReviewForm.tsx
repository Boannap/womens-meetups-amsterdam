"use client";

import { useState } from "react";
import ReviewPhoto from "@/components/ReviewPhoto";

type L = "nl" | "en";
const T = {
  nl: {
    h: "Hoe was je tafel? 💌", p: "Fijn dat je erbij was! Vertel ons hoe het was, dan maken we elke tafel nog leuker.",
    name: "Je voornaam", age: "Je leeftijd", ev: "Bij welke meetup was je?", rate: "Hoe vond je het?", match: "Klikte het met de meiden aan tafel?", drag: "Sleep het balkje",
    again: "Kom je nog eens?", a: { yes: "Zeker", maybe: "Misschien", no: "Nee" },
    best: "Wat was het leukst? Kies er zoveel je wilt", b: { people: "De meiden", cards: "De kaartjes", cafe: "Het café", vibe: "De sfeer", other: "Anders, namelijk…" }, otherPh: "Wat vond je nog meer leuk?",
    c: "Schrijf over je ervaring (kort of lang), we waarderen dit enorm!", ph: "Wat maakte het leuk, wie heb je ontmoet, wat kan beter?",
    pub: "Hoe mag je review op de website?", withName: "Met mijn voornaam", anon: "Alleen anoniem",
    send: "Versturen", busy: "Even laden…", missing: "Vul nog in:", done: "Dankjewel! Je review is ontvangen 🤍 Tot de volgende tafel ☕", err: "Dat lukte niet, probeer het nog eens.",
    back: "Naar de website",
    f: { name: "voornaam", age: "leeftijd", rating: "hartjes", match: "balkje", again: "nog eens komen", best: "het leukst", best_other: "wat je nog meer leuk vond", comment: "je ervaring", anonymous: "voornaam of anoniem" },
  },
  en: {
    h: "How was your table? 💌", p: "So glad you joined! Tell us how it was, so we can make every table even better.",
    name: "Your first name", age: "Your age", ev: "Which meetup did you join?", rate: "How did you like it?", match: "Did you click with the women at your table?", drag: "Drag the slider",
    again: "Will you come again?", a: { yes: "Definitely", maybe: "Maybe", no: "No" },
    best: "What did you like most? Pick as many as you like", b: { people: "The women", cards: "The cards", cafe: "The café", vibe: "The vibe", other: "Something else…" }, otherPh: "What else did you love?",
    c: "Write about your experience (short or long), we really appreciate it!", ph: "What made it great, who did you meet, what could be better?",
    pub: "How may we show your review on the website?", withName: "With my first name", anon: "Anonymous only",
    send: "Send", busy: "Sending…", missing: "Still to fill in:", done: "Thank you! Your review is in 🤍 See you at the next table ☕", err: "That didn't work, please try again.",
    back: "To the website",
    f: { name: "first name", age: "age", rating: "hearts", match: "slider", again: "coming again", best: "liked most", best_other: "what else you loved", comment: "your experience", anonymous: "first name or anonymous" },
  },
} as const;

export default function OpenReviewForm({ lang, events, src }: { lang: L; events: { id: string; label: string }[]; src: string }) {
  const t = T[lang];
  const [name, setName] = useState(""); const [age, setAge] = useState(""); const [event, setEvent] = useState(events[0]?.id ?? "");
  const [rating, setRating] = useState(0); const [pct, setPct] = useState<number | null>(null);
  const [again, setAgain] = useState(""); const [best, setBest] = useState<string[]>([]); const [other, setOther] = useState("");
  const [comment, setComment] = useState(""); const [anon, setAnon] = useState<boolean | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const [tried, setTried] = useState(false);
  const [photo, setPhoto] = useState<{ data: string | null; ok: boolean }>({ data: null, ok: false });

  const missing = [
    !name.trim() && "name", !(Number(age) >= 16 && Number(age) <= 99) && "age", !rating && "rating", pct === null && "match", !again && "again", !best.length && "best",
    best.includes("other") && !other.trim() && "best_other", !comment.trim() && "comment", anon === null && "anonymous",
  ].filter(Boolean) as (keyof typeof t.f)[];
  const complete = missing.length === 0 && !!event;

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setTried(true);
    if (!complete || state === "busy") return; // everything required, never twice
    const hp = (e.currentTarget.elements.namedItem("website") as HTMLInputElement)?.value || "";
    setState("busy");
    const r = await fetch("/api/review-open", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, age: Number(age), event, rating, match_pct: pct, again, best, best_other: other, comment, anonymous: anon, src, website: hp, photo: photo.data, photo_ok: photo.ok }) }).catch(() => null);
    setState(r && r.ok ? "done" : "err");
  }
  const toggle = (v: string) => setBest((x) => (x.includes(v) ? x.filter((y) => y !== v) : [...x, v]));
  const miss = (k: keyof typeof t.f) => tried && missing.includes(k) ? " orv-miss" : "";

  return (
    <div className="orv">
      <h1 className="display">{t.h}</h1>
      {state === "done" ? <p className="orv-done">{t.done}</p> : (
        <form onSubmit={send} noValidate>
          <p>{t.p}</p>
          <div className="orv-row">
            <label className={miss("name")}>{t.name}<input maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" /></label>
            <label className={miss("age")}>{t.age}<input inputMode="numeric" maxLength={2} value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))} /></label>
          </div>
          {events.length > 0 && <label>{t.ev}<select value={event} onChange={(e) => setEvent(e.target.value)}>{events.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}</select></label>}
          <div className={`orv-q${miss("rating")}`}>{t.rate}<div className="orv-stars">{[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} aria-label={`${n}/5`} aria-pressed={rating >= n} className={rating >= n ? "on" : ""} onClick={() => setRating(n)}>♥</button>
          ))}</div></div>
          <div className={`orv-q${miss("match")}`}>{t.match}
            <div className="orv-range">
              <input type="range" min={0} max={100} step={5} value={pct ?? 50} className={pct === null ? "untouched" : ""}
                onChange={(e) => setPct(Number(e.target.value))} onPointerDown={() => pct === null && setPct(50)} aria-label={t.match} />
              <b>{pct === null ? t.drag : `${pct}%`}</b>
            </div>
          </div>
          <div className={`orv-q${miss("again")}`}>{t.again}<div className="orv-chips">{Object.entries(t.a).map(([v, l]) => (
            <button type="button" key={v} className={again === v ? "on" : ""} aria-pressed={again === v} onClick={() => setAgain(v)}>{l}</button>
          ))}</div></div>
          <div className={`orv-q${miss("best")}${miss("best_other")}`}>{t.best}<div className="orv-chips">{Object.entries(t.b).map(([v, l]) => (
            <button type="button" key={v} className={best.includes(v) ? "on" : ""} aria-pressed={best.includes(v)} onClick={() => toggle(v)}>{l}</button>
          ))}</div>
            {best.includes("other") && <input maxLength={80} value={other} onChange={(e) => setOther(e.target.value)} placeholder={t.otherPh} />}
          </div>
          <label className={miss("comment")}>{t.c}<textarea rows={5} maxLength={600} placeholder={t.ph} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
          <div className={`orv-q${miss("anonymous")}`}>{t.pub}<div className="orv-chips">
            <button type="button" className={anon === false ? "on" : ""} aria-pressed={anon === false} onClick={() => setAnon(false)}>{t.withName}</button>
            <button type="button" className={anon === true ? "on" : ""} aria-pressed={anon === true} onClick={() => setAnon(true)}>{t.anon}</button>
          </div></div>
          <ReviewPhoto lang={lang} onChange={setPhoto} />
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999 }} />
          <button className={`btn btn-wine${complete ? "" : " orv-off"}`} type="submit" disabled={state === "busy"}>{state === "busy" ? t.busy : t.send}</button>
          {tried && !complete && <p className="orv-err">{t.missing} {missing.map((k) => t.f[k]).join(", ")}</p>}
          {state === "err" && <p className="orv-err">{t.err}</p>}
        </form>
      )}
      <p className="orv-back"><a href={lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com"}>{t.back} →</a></p>
    </div>
  );
}
