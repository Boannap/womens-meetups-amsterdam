"use client";

import { useRef, useState } from "react";
import { dict, type Lang } from "@/lib/site";
import { quizType, quizTraits, type TypeKey } from "@/lib/quiz";
import { track } from "./Tracker";

/**
 * Match quiz only, for guests of a table Boanna filled herself (like the launch).
 * No payment, no sign-up: first name, age, hobbies, wish and the 8 questions. Same name twice updates, never doubles.
 */
export default function MatchQuiz({ lang, event, when, place }: { lang: Lang; event: string; when: string; place: string }) {
  const t = dict(lang) as any;
  const nl = lang === "nl";
  const [answers, setAnswers] = useState<(number | null)[]>(() => t.quiz.map(() => null));
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const started = useRef(false);
  const type: TypeKey | null = quizType(answers);
  const traits = quizTraits(answers);
  const typeInfo = type ? (t.types as Record<TypeKey, string[]>)[type] : null;
  const left = answers.filter((a) => a === null).length;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy" || state === "done") return; // never twice
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    if (!type) { setStep(Math.max(0, answers.findIndex((x) => x === null))); f.querySelector("#mq-quiz")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const fd = new FormData(f);
    setState("busy");
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch("/api/match", { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: event, name: fd.get("name"), age: fd.get("age"), hobbies: fd.get("hobbies"), wish: fd.get("wish"), quiz: answers, personality: type, vibe: traits?.code, language: nl ? "Nederlands" : "English" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error();
      track("form", "match_done", undefined, type);
      setState("done");
      scrollTo({ top: 0, behavior: "smooth" });
    } catch { setState("error"); } finally { clearTimeout(tm); }
  }

  if (state === "done") return (
    <div className="join-done" style={{ textAlign: "center", padding: "10px 0 30px" }}>
      <p style={{ fontFamily: "var(--font-caveat, Caveat), cursive", fontSize: 30, color: "var(--wine, #6E1018)", margin: 0 }}>{nl ? "Dankjewel! ☕" : "Thank you! ☕"}</p>
      <p>{nl ? `We gebruiken jouw antwoorden om de tafels zo leuk mogelijk in te delen. Tot ${when} bij ${place}!` : `We'll use your answers to put together the best possible tables. See you ${when} at ${place}!`}</p>
    </div>
  );

  return (
    <form className="join" onSubmit={submit} noValidate onFocus={() => { if (!started.current) { started.current = true; track("form", "match_start"); } }}>
      <div className="field"><label className="l" htmlFor="mq-n">{t.j_name}</label><input id="mq-n" name="name" required maxLength={60} autoComplete="given-name" /></div>
      <div className="field"><label className="l" htmlFor="mq-a">{t.j_age}</label><input id="mq-a" name="age" inputMode="numeric" maxLength={3} placeholder={t.j_age_ph} /></div>
      <div className="field full"><label className="l" htmlFor="mq-h">{t.j_hobbies}</label><textarea id="mq-h" name="hobbies" rows={4} maxLength={1500} placeholder={t.j_hobbies_ph} required /></div>
      <div className="field full"><label className="l" htmlFor="mq-w">{t.j_wish}</label><textarea id="mq-w" name="wish" rows={3} maxLength={800} placeholder={t.j_wish_ph} /></div>
      <fieldset className="field full quiz" id="mq-quiz">
        <legend>{t.q_title}</legend>
        <p className="quiz-intro">{t.q_intro}</p>
        {step < t.quiz.length && (() => {
          const qi = step; const [q, opts] = t.quiz[qi];
          return (
            <div className="quiz-q quiz-step" key={qi}>
              <div className="quiz-nav">
                <button type="button" className="quiz-back" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={qi === 0} aria-label={nl ? "Vorige vraag" : "Previous question"}>←</button>
                <p className="quiz-n">{qi + 1}/{t.quiz.length} · {q as string}</p>
              </div>
              <div className="quiz-bar"><span style={{ width: `${((t.quiz.length - left) / t.quiz.length) * 100}%` }} /></div>
              <div className="pills">
                {(opts as string[]).map((o, oi) => (
                  <label key={o}><input type="radio" name={`q${qi}`} checked={answers[qi] === oi}
                    onChange={() => { setAnswers((a) => a.map((v, i) => (i === qi ? oi : v))); setTimeout(() => setStep(qi + 1), qi === t.quiz.length - 1 ? 650 : 110); }} /><span>{o}</span></label>
                ))}
              </div>
            </div>
          );
        })()}
        {step >= t.quiz.length && <button type="button" className="quiz-redo" onClick={() => setStep(t.quiz.length - 1)}>← {nl ? "Antwoord aanpassen" : "Change an answer"}</button>}
        {typeInfo && traits && (
          <div className="quiz-result on"><div className="vibe"><div className="vibe-ring" style={{ background: "#F2A7B8" }}><span>{traits.code}</span></div>
            <div className="vibe-txt"><small>{t.q_result}</small><span>{typeInfo[1]}</span><p className="vibe-soft">{t.q_soft}</p></div></div></div>
        )}
      </fieldset>
      {state === "error" && <p className="field full" style={{ color: "#B3261E" }}>{nl ? "Dat lukte even niet. Probeer het nog een keer?" : "That didn't work. Could you try again?"}</p>}
      <div className="field full" style={{ textAlign: "center" }}>
        <button type="submit" className="btn btn-wine" disabled={state === "busy"}>{state === "busy" ? (nl ? "Even laden…" : "Loading…") : !type ? (nl ? `Nog ${left} vraagjes` : `${left} questions to go`) : (nl ? "Verstuur mijn match ✨" : "Send my match ✨")}</button>
      </div>
    </form>
  );
}
