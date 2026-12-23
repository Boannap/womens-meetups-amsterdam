"use client";
import { useState } from "react";
import { track } from "./Tracker";
import type { Lang } from "@/lib/site";

/** Footer mailing list: name + e-mail, welcome mail goes out right away. */
export default function NewsletterForm({ lang, source = "footer" }: { lang: Lang; source?: string }) {
  const nl = lang === "nl";
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [mailLang, setMailLang] = useState<Lang>(lang); // which language she wants the newsletter in
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return; // never twice
    const f = new FormData(e.currentTarget);
    setState("sending");
    const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: f.get("name"), email: f.get("email"), website: f.get("website"), lang: mailLang, source }) }).catch(() => null);
    if (r?.ok) { setState("done"); track("newsletter", "signup"); } else setState("error");
  }
  return (
    <div className="ft-news">
      <div className="ft-news-txt">
        <h4>{nl ? "Blijf op de hoogte 💌" : "Stay in the loop 💌"}</h4>
        <p>{nl ? "Als eerste de nieuwe data, leuke plekjes in Amsterdam en af en toe iets extra's. Geen spam, uitschrijven kan altijd." : "New dates first, lovely spots in Amsterdam and now and then something extra. No spam, unsubscribe any time."}</p>
      </div>
      {state === "done" ? (
        <p className="ft-news-ok" role="status">{nl ? "Gelukt! Check je inbox voor je welkomstmail 💕" : "You're in! Check your inbox for your welcome e-mail 💕"}</p>
      ) : (
        <form className="ft-news-form" onSubmit={submit}>
          <input name="name" type="text" maxLength={80} autoComplete="given-name" placeholder={nl ? "Voornaam" : "First name"} aria-label={nl ? "Voornaam" : "First name"} />
          <input name="email" type="email" required maxLength={160} autoComplete="email" placeholder={nl ? "Je e-mailadres" : "Your e-mail"} aria-label="E-mail" />
          <div className="ft-news-lang" role="radiogroup" aria-label={nl ? "Taal van de nieuwsbrief" : "Newsletter language"}>
            <span>{nl ? "Nieuwsbrief in:" : "Newsletter in:"}</span>
            {(["nl", "en"] as Lang[]).map((l) => (
              <button key={l} type="button" role="radio" aria-checked={mailLang === l} className={mailLang === l ? "on" : ""} onClick={() => setMailLang(l)}>
                {l === "nl" ? "🇳🇱 Nederlands" : "🇬🇧 English"}
              </button>
            ))}
          </div>
          <input name="website" type="text" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
          <button type="submit" disabled={state === "sending"}>{state === "sending" ? (nl ? "Even laden…" : "Loading…") : nl ? "Inschrijven" : "Sign me up"}</button>
          {state === "error" && <p className="ft-news-err" role="alert">{nl ? "Dat lukte niet. Check je e-mailadres en probeer het nog eens." : "That didn't work. Check your e-mail and try again."}</p>}
        </form>
      )}
    </div>
  );
}
