"use client";

import { useEffect, useRef, useState } from "react";
import { EVENTS, privacyPath, guidelinesPath, dict, type Dict, type Lang } from "@/lib/site";
import PhoneInput from "./PhoneInput";
import { quizType, quizTraits, type TypeKey } from "@/lib/quiz";
import { useSeats, isEventFull } from "@/lib/useSeats";
import { track } from "./Tracker";

// €12.50 incl. 21% VAT: VAT = 12.50 - 12.50/1.21 = 2.17; service costs = Stripe iDEAL fee. First coffee included.
const PAGES = 5;
const PRICE = { total: "12.50", vat: "2.17", service: "0.32", seat: "10.01" };

function linkify(text: string, lang: Lang) {
  const links: [string, string][] = lang === "nl"
    ? [["voorwaarden", `${privacyPath("nl")}#cancellation`], ["privacyverklaring", `${privacyPath("nl")}#top`], ["huisregels", guidelinesPath("nl")]]
    : [["terms", `${privacyPath("en")}#cancellation`], ["privacy policy", `${privacyPath("en")}#top`], ["table guidelines", guidelinesPath("en")]];
  let parts: (string | React.ReactElement)[] = [text];
  for (const [word, url] of links) {
    parts = parts.flatMap((p) => (typeof p === "string" && p.includes(word) ? [p.split(word)[0], <a key={word} href={url} target="_blank" rel="noopener">{word}</a>, p.split(word).slice(1).join(word)] : [p]));
  }
  return parts;
}

export default function JoinForm({ t: t0, lang: lang0 }: { t: Dict; lang: Lang }) {
  // The form follows the language she says she speaks: pick Dutch on the English site and the whole form switches to Dutch (and back).
  const [formLang, setFormLang] = useState<Lang>(lang0);
  const lang = formLang;
  const t = formLang === lang0 ? t0 : dict(formLang);
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [cancelled, setCancelled] = useState(false);
  // Back from Stripe: ?paid=1 shows the thank-you, ?cancelled=1 a short note above the form.
  // Friend discount: ?ref=<own link from the review mail>, ?vriendin=<group> for invited friends, &g=<group> after paying.
  const [ref, setRef] = useState<{ token: string; name: string } | null>(null);
  const [invite, setInvite] = useState<{ group: string; pct: number; event: string; from: string } | null>(null);
  const [shareGroup, setShareGroup] = useState<string | null>(null);
  const [refErr, setRefErr] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoUsed, setPromoUsed] = useState(false);
  const [codeIn, setCodeIn] = useState("");
  const [codeErr, setCodeErr] = useState("");
  const [already, setAlready] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("paid") === "1") { setState("ok"); setPaidBack(true); if (q.get("g")) setShareGroup(q.get("g")); }
    if (q.get("cancelled") === "1") setCancelled(true);
    const pc = q.get("code");
    // Land exactly on the form (date + quiz + ticket) when she comes via a code link, the embed on another site (?date=) or a #join link:
    // instant jumps while images above it load; stop once she scrolls or taps herself.
    if ((pc && /^[A-Z0-9-]{4,30}$/i.test(pc)) || q.get("date") || window.location.hash === "#join") {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      let user = false; const mark = () => { user = true; };
      ["wheel", "touchstart", "keydown"].forEach((ev) => window.addEventListener(ev, mark, { once: true, passive: true }));
      const go = () => { const el = document.getElementById("join"); if (!el || user) return; window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" as ScrollBehavior }); };
      [50, 300, 800, 1500, 2500, 4000].forEach((ms) => setTimeout(go, ms));
    }
    if (pc && /^[A-Z0-9-]{4,30}$/i.test(pc)) { setPromo(pc.toUpperCase());
      const copy = () => { navigator.clipboard?.writeText(pc.toUpperCase()).catch(() => {}); window.removeEventListener("pointerdown", copy); };
      window.addEventListener("pointerdown", copy); track("promo", "seen", undefined, pc.toUpperCase().slice(0, 20)); fetch(`/api/promo-state?code=${encodeURIComponent(pc)}`).then((r) => r.json()).then((d) => { if (d?.state === "used") setPromoUsed(true); }).catch(() => {}); }
    const tk = q.get("ref"), gr = q.get("vriendin");
    if (tk) fetch(`/api/referral?token=${encodeURIComponent(tk)}`).then((r) => r.json()).then((d) => { if (d?.ok) setRef({ token: tk, name: d.first_name || "" }); }).catch(() => {});
    if (gr) fetch(`/api/referral?group=${encodeURIComponent(gr)}`).then((r) => r.json()).then((d) => { if (d?.ok) { setInvite({ group: gr, pct: d.pct, event: d.event_id, from: d.from || "" }); setEventId(d.event_id); } }).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [answers, setAnswers] = useState<(number | null)[]>(() => t.quiz.map(() => null));
  const [step, setStep] = useState(0);
  // The form is split into small pages with a progress bar, so it never feels long.
  // Order (30 Dec 2026): 0 date + first name + e-mail, 1 quiz, 2 about you, 3 contact & table, 4 finish. The quiz comes straight after the e-mail,
  // so she gets to the fun part fast; the lead (and the "finish your match" reminder) is still saved as soon as she leaves page 0.
  // Leads keep counting pages 0-4 ("stap x van 5"), so old leads read the same.
  const QUIZ = 1;
  const [page, setPage] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  // Back from Stripe (their Back arrow, or the phone's/browser's back): put her on the last step with the receipt, everything still filled in.
  const resume = useRef<{ url: string; sig: string } | null>(null);
  // Same date and e-mail as the sign-up she just made = the same booking (the phone field reformats itself, so compare only these).
  const keyOf = (fd: FormData) => `${fd.get("event_id") || fd.get("event") || ""}|${String(fd.get("email") || "").trim().toLowerCase()}`;
  const formSig = (f: HTMLFormElement) => JSON.stringify(Array.from(new FormData(f).entries()).filter(([, v]) => typeof v === "string"));
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("paid") === "1") { try { sessionStorage.removeItem("wma_join"); } catch {} return; }
    const restore = () => {
      let sv: { at: number; entries: [string, string][]; answers: (number | null)[]; promo: string | null; url: string; sig: string } | null = null;
      try { sv = JSON.parse(sessionStorage.getItem("wma_join") || "null"); } catch {}
      if (!sv || Date.now() - sv.at > 60 * 60 * 1000) return;
      const nav = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
      if (q.get("cancelled") !== "1" && nav !== "back_forward") return;
      const f = formRef.current; if (!f) return;
      const saved = sv;
      setAnswers(saved.answers); if (saved.promo) setPromo(saved.promo);
      const apply = (only?: string) => {
        const seen = new Set<string>();
        for (const [k, v] of saved.entries) {
          if (only ? k !== only : k === "speaks") continue;
          const els = Array.from(f.querySelectorAll<HTMLInputElement>(`[name="${k}"]`));
          for (const el of els) {
            if (el.type === "radio" || el.type === "checkbox") { if (el.value === v && !el.checked) el.click(); }
            else if (!seen.has(k)) {
              seen.add(k);
              const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
              Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, v);
              el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
            }
          }
        }
      };
      apply("speaks");
      setTimeout(() => { apply(); setTimeout(() => { apply(); resume.current = { url: saved.url, sig: formRef.current ? keyOf(new FormData(formRef.current)) : "" }; setPage(PAGES - 1); setState("idle");
        document.getElementById("join")?.scrollIntoView({ block: "start" }); }, 150); }, 150);
    };
    restore();
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) { setState("idle"); } };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [fieldOther, setFieldOther] = useState(false);
  const [hopeOther, setHopeOther] = useState(false);
  const [foundOther, setFoundOther] = useState(false);
  const [hopeN, setHopeN] = useState(0);
  const [paidBack, setPaidBack] = useState(false);
  const type: TypeKey | null = quizType(answers);
  const traits = quizTraits(answers);
  const [started, setStarted] = useState(false);
  const touched = useRef(new Set<string>());
  useEffect(() => { if (type) track("form", "quiz_done", undefined, type); }, [type]);
  // The browser's own autofill (Bo… → Boanna) fills name, e-mail and phone. We no longer keep our own copy on the device.
  useEffect(() => { try { localStorage.removeItem("wma-me"); } catch {} }, []);
  const upcoming = EVENTS.filter((e) => new Date(e.end) > new Date() && !e.waitlistClosed);
  const seats = useSeats();
  const isFull = (id: string) => { const e = upcoming.find((x) => x.id === id); return !!e && isEventFull(e, seats); };
  const [eventId, setEventId] = useState<string>(() => (upcoming.find((e) => !isFull(e.id)) ?? upcoming[0])?.id ?? "");
  const waitlist = isFull(eventId) && !promo?.startsWith("GUEST-"); // invited guest (Boanna's own guest) always gets a seat, also when the date is full
  useEffect(() => {
    const pick = (ev: Event) => setEventId((ev as CustomEvent<string>).detail);
    // ?date=2027-01-10 (from the embed on partner sites) picks that date straight away.
    try { const d = new URLSearchParams(location.search).get("date"); if (d && upcoming.some((e) => e.id === d)) setEventId(d); } catch {}
    window.addEventListener("wma:pick-event", pick);
    return () => window.removeEventListener("wma:pick-event", pick);
  }, []);
  const fmtDate = (d: string) => new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-GB", { timeZone: "Europe/Amsterdam", weekday: "short", day: "numeric", month: "short" }).format(new Date(d));
  const typeInfo = type ? (t.types as Record<TypeKey, string[]>)[type] : null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (page < PAGES - 1) { next(); return; }
    if (!form.checkValidity()) { const bad = form.querySelector<HTMLElement>(":invalid"); const pg = bad?.closest<HTMLElement>("[data-page]")?.dataset.page; if (pg) setPage(Number(pg)); setTimeout(() => form.reportValidity(), 50); return; }
    if (!type) { setStep(Math.max(0, answers.findIndex((x) => x === null))); form.querySelector("#quiz")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    // Came back from Stripe and changed nothing: pay for the same sign-up instead of signing up twice.
    if (resume.current && resume.current.sig === keyOf(new FormData(form))) { setState("sending"); window.location.href = resume.current.url; return; }
    const fd = new FormData(form);
    const body = {
      name: fd.get("name"), email: fd.get("email"), age: fd.get("age"), language: fd.get("language"), speaks: fd.get("speaks"),
      personality: type, quiz: answers,
      field: fieldOther ? `${fd.get("field")}: ${fd.get("field_other") || ""}` : fd.get("field"),
      hobbies: fd.get("hobbies"),
      phone: fd.get("phone") || "", contact_pref: fd.get("phone") ? "whatsapp_email" : "email",
      whatsapp_consent: !!fd.get("phone"),
      hoping: fd.getAll("hoping").map((h) => (hopeOther && h === t.j_hopes[t.j_hopes.length - 1] ? `${h}: ${fd.get("hope_other") || ""}` : h)), instagram: fd.get("instagram") ? `@${String(fd.get("instagram")).replace(/^@+/, "")}` : "",
      consent: fd.get("consent") === "on", newsletter: fd.get("newsletter") === "on", site_lang: lang,
      event_id: eventId, waitlist, found_via: foundOther ? `${fd.get("found_via")}: ${fd.get("found_other") || ""}` : fd.get("found_via"), table_wish: fd.get("table_wish"),
      website: fd.get("website"), // honeypot, must stay empty
    };
    setState("sending"); setRefErr("");
    track("form", "submit", undefined, waitlist ? "waitlist" : "seat");
    if (promo && !waitlist) track("promo", "used", undefined, promo.slice(0, 20));
    // Inviter with friends: first create the group, so her own ticket gets the discount too.
    let refGroup: string | null = invite?.group ?? null;
    const friends = [fd.get("friend1"), fd.get("friend2")].filter((x): x is string => typeof x === "string" && !!x.trim());
    if (ref && friends.length && !waitlist) {
      const r = await fetch("/api/referral", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: ref.token, event: eventId, emails: friends, together: fd.get("together") === "on" }) }).then((x) => x.json()).catch(() => null);
      if (!r?.ok) {
        const why: Record<string, [string, string]> = {
          not_new: ["Een van je vriendinnen staat al bij ons ingeschreven. De korting geldt alleen voor nieuwe meiden.", "One of your friends has already signed up with us. The discount is only for new girls."],
          self: ["Vul de e-mail van je vriendin in, niet je eigen.", "Fill in your friend's e-mail, not your own."],
          used: ["Je persoonlijke link is al gebruikt.", "Your personal link has already been used."],
          expired: ["Je persoonlijke link is verlopen.", "Your personal link has expired."],
        };
        setRefErr((why[r?.reason] ?? ["Dat lukte niet, check de e-mailadressen.", "That didn't work, check the e-mail addresses."])[lang === "nl" ? 0 : 1]);
        setState("idle"); return;
      }
      refGroup = r.group;
    }
    try {
      const res = await fetch("/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, ref_group: refGroup, promo }) });
      if (res.status === 409) {
        const d = await res.json().catch(() => ({}));
        const m: Record<string, [string, string]> = {
          email: ["Deze kortingscode is persoonlijk en hoort bij een ander e-mailadres. Gebruik het e-mailadres waarop je de code kreeg.", "This discount code is personal and belongs to another e-mail address. Use the address you received the code on."],
          event: [promo?.startsWith("GUEST-") ? "Deze uitnodiging geldt voor zondag 10 januari. Kies die datum bovenaan." : "Deze kortingscode geldt niet voor deze datum.", promo?.startsWith("GUEST-") ? "This invitation is for Sunday 10 January. Pick that date at the top." : "This discount code isn't valid for this date."],
          expired: ["Deze kortingscode is verlopen.", "This discount code has expired."],
          used: ["Deze kortingscode is al gebruikt.", "This discount code has already been used."],
          unknown: ["Deze kortingscode kennen we niet.", "We don't recognise this discount code."],
        };
        setRefErr((m[d.reason] || m.unknown)[lang === "nl" ? 0 : 1]); setState("idle"); return;
      }
      const data = res.ok ? await res.json().catch(() => ({})) : null;
      if (data?.already) setAlready(true);
      if (data?.checkout_url) {
        try { if (data.pay_url) sessionStorage.setItem("wma_join", JSON.stringify({ at: Date.now(), entries: JSON.parse(formSig(form)), answers, promo, url: data.pay_url, sig: formSig(form) })); } catch {}
        window.location.href = data.checkout_url; return;
      }
      setState(res.ok ? "ok" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "ok") {
    return (
      <div className="join" style={{ display: "block" }}>
        {already && <p role="status" style={{ background: "#FCEAEC", borderRadius: 14, padding: "12px 16px", color: "var(--wine)", fontWeight: 700, marginBottom: 12 }}>{lang === "nl" ? "Je stond er al in met deze uitnodiging 🎉 Je hoeft niets meer te doen, tot aan tafel!" : "You were already signed up with this invitation 🎉 Nothing else to do, see you at the table!"}</p>}
        {paidBack ? (
          <div className="ok ok-paid">
            <svg className="mug" viewBox="0 0 200 200" aria-hidden="true">
              <g className="steam" fill="none" stroke="#F3A9B8" strokeWidth="7" strokeLinecap="round">
                <path d="M78 70c-10-12 10-20 0-34" /><path d="M100 64c-10-12 10-20 0-34" /><path d="M122 70c-10-12 10-20 0-34" />
              </g>
              <g className="cup">
                <path d="M50 88h100l-10 62a20 20 0 0 1-20 16H80a20 20 0 0 1-20-16z" fill="#5A0F14" />
                <path d="M146 100c22-4 30 26 4 34" fill="none" stroke="#5A0F14" strokeWidth="9" strokeLinecap="round" />
                <path d="M84 118c6 8 26 8 32 0" fill="none" stroke="#F3A9B8" strokeWidth="5" strokeLinecap="round" />
                <circle cx="82" cy="108" r="4" fill="#F3A9B8" /><circle cx="118" cy="108" r="4" fill="#F3A9B8" />
              </g>
              <ellipse cx="100" cy="176" rx="62" ry="8" fill="#E4472F" opacity=".25" />
            </svg>
            <h3>{lang === "nl" ? "Je hebt een plek aan tafel!" : "You've got a seat at the table!"}</h3>
            <ol className="ok-steps">
              <li><b>💌 {lang === "nl" ? "Zodra je gematcht bent" : "Once you're matched"}</b><span>{lang === "nl" ? "krijg je een mailtje van ons." : "you'll get an e-mail from us."}</span></li>
              <li><b>📍 {lang === "nl" ? "2 dagen van tevoren" : "2 days before"}</b><span>{lang === "nl" ? "sturen we je het café en de voornamen van je tafelgenoten." : "we send you the café and your tablemates' first names."}</span></li>
              <li><b>☕ {lang === "nl" ? "Op de dag zelf" : "On the day"}</b><span>{lang === "nl" ? "schuif je gewoon aan. Wij zorgen voor de rest!" : "just show up. We'll take care of the rest!"}</span></li>
            </ol>
            <p className="ok-small">{lang === "nl" ? "Je betaalbewijs staat in je mail. Check ook even je spammap." : "Your receipt is in your inbox. Check your spam folder too."}</p>
          </div>
        ) : <div className="ok"><h3>{waitlist ? t.j_ok_wait_t : t.j_ok_t}</h3><p>{waitlist ? t.j_ok_wait_p : t.j_ok_p}</p></div>}
        <div>
          {shareGroup && (() => {
            const link = `${window.location.origin}${window.location.pathname}?vriendin=${shareGroup}#join`;
            return <div className="share-friends" style={{ marginTop: 18 }}>
              <p><b>{lang === "nl" ? "Stuur deze link naar je vriendin(nen):" : "Send this link to your friend(s):"}</b><br />{lang === "nl" ? "Met deze link krijgen zij dezelfde korting, op welke datum ze ook kiezen. Ze vullen hun eigen quiz in." : "With this link they get the same discount, on whichever date they pick. They fill in their own quiz."}</p>
              <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} style={{ width: "100%" }} />
              <button type="button" className="btn btn-wine" style={{ marginTop: 10 }} onClick={() => navigator.clipboard?.writeText(link)}>{lang === "nl" ? "Kopieer link" : "Copy link"}</button>
            </div>;
          })()}
        </div>
      </div>
    );
  }

  const nl = lang === "nl";
  const PAGE_NAMES = nl ? ["Jouw meetup", "Snelle quiz", "Over jou", "Contact", "Afronden"] : ["Your meetup", "Quick quiz", "About you", "Contact", "Finish"];
  function next() {
    const box = formRef.current?.querySelector<HTMLElement>(`[data-page="${page}"]`);
    if (box) {
      const bad = Array.from(box.querySelectorAll<HTMLInputElement>("input,select,textarea")).find((el) => !el.checkValidity());
      if (bad) { bad.reportValidity(); return; }
    }
    if (page === QUIZ && !type) { setStep(Math.max(0, answers.findIndex((x) => x === null))); return; }
    track("form", `page:${page + 2}`);
    // Save how far she got (from page 1 on, once her e-mail is filled in), so we can send one friendly "finish your match" reminder.
    try {
      const fd = new FormData(formRef.current!);
      const em = String(fd.get("email") || "");
      if (em.includes("@") && localStorage.getItem("wma-owner") !== "1")
        fetch("/api/lead", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: em, name: fd.get("name") || "", event_id: eventId || "", lang, page: page + 1 }) }).catch(() => {});
    } catch {}
    setPage((n) => Math.min(PAGES - 1, n + 1));
    toTop();
  }
  // After a page change the form height changes: jump straight back to the top of the form (instant, so it can't overshoot).
  const toTop = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    const f = formRef.current; if (!f) return;
    const y = f.getBoundingClientRect().top + window.scrollY - 110;
    if (Math.abs(window.scrollY - y) > 40) window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
  }));
  const back = () => { setPage((n) => Math.max(0, n - 1)); toTop(); };
  const nav = (last = false) => (
    <div className="full field fnav">
      {page > 0 && <button type="button" className="btn btn-ghost fback" onClick={back}>← {nl ? "Terug" : "Back"}</button>}
      {!last && <button type="button" className="btn btn-wine" onClick={next} disabled={page === QUIZ && !type}>{page === QUIZ && !type ? (nl ? `Nog ${answers.filter((a) => a === null).length} vraagjes` : `${answers.filter((a) => a === null).length} questions to go`) : page === QUIZ - 1 ? (nl ? "Naar de quiz ☕" : "To the quiz ☕") : (nl ? "Volgende →" : "Next →")}</button>}
    </div>
  );
  const pills = (name: string, arr: string[], type: "radio" | "checkbox", req = true) => (
    <div className="pills">
      {arr.map((o, i) => (
        <label key={o}>
          <input type={type} name={name} value={o} required={req && type === "radio" && i === 0} />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );

  return (
    <form className="join" ref={formRef} autoComplete="on" onSubmit={onSubmit} noValidate onFocus={(e) => { if (!started) { setStarted(true); track("form", "start"); } const n = (e.target as unknown as HTMLInputElement).name?.replace(/^q\d$/, "quiz"); if (n && !touched.current.has(n)) { touched.current.add(n); track("form", `field:${n}`); } }}>
      {promo && !promo.startsWith("GUEST-") && !promoUsed && !waitlist && <p role="status" className="full" style={{ background: "#FCEAEC", border: "2px dashed var(--pink)", borderRadius: 14, padding: "12px 16px", color: "var(--wine)", fontWeight: 600, margin: "0 0 12px" }}>🎁 {lang === "nl" ? <>Kortingscode <b>{promo}</b> is al ingevuld: je krijgt 10% korting. Je ziet het terug bij de prijs.</> : <>Discount code <b>{promo}</b> is already applied: you get 10% off. You'll see it at the price.</>}</p>}
      {promoUsed && promo?.startsWith("GUEST-") && <p role="alert" className="full" style={{ background: "#FCEAEC", border: "2px dashed var(--pink)", borderRadius: 14, padding: "12px 16px", color: "var(--wine)", fontWeight: 600 }}>{lang === "nl" ? "Deze uitnodiging is al gebruikt. Heb jij je er al mee aangemeld? Dan sta je erin, je hoeft niets meer te doen. Kijk in je mail (ook in spam) voor je bevestiging. Klopt er iets niet? Stuur ons een berichtje." : "This invitation has already been used. Did you already sign up with it? Then you're in, no need to do anything else. Check your inbox (and spam) for your confirmation. Something not right? Send us a message."}</p>}
      {invite && <p className="full invite-banner" style={{ background: "var(--pink)", color: "var(--wine)", padding: "14px 18px", borderRadius: 16, fontWeight: 600 }}>
        {lang === "nl" ? `${invite.from || "Je vriendin"} heeft je uitgenodigd! Je krijgt ${invite.pct}% korting op je plek, op elke datum. Gebruik het e-mailadres dat zij heeft ingevuld.` : `${invite.from || "Your friend"} invited you! You get ${invite.pct}% off your seat, on any date. Use the e-mail address she filled in.`}
      </p>}
      <div className="full fprog" aria-live="polite">
        <div className="fprog-top"><b>{nl ? `Stap ${page + 1} van ${PAGES}` : `Step ${page + 1} of ${PAGES}`}</b><span>{PAGE_NAMES[page]}</span></div>
        <div className="fprog-bar"><span style={{ width: `${((page + 1) / PAGES) * 100}%` }} /></div>
        <ol className="fprog-dots">{PAGE_NAMES.map((n, i) => <li key={n} className={i < page ? "done" : i === page ? "on" : ""}>{i < page ? "✓" : i + 1}</li>)}</ol>
        <p className="fprog-left">{(() => { const left = PAGES - 1 - page; return page === 0 ? (nl ? `Hierna meteen de quiz, ${t.quiz.length} tikjes en je weet je vibe ✨` : `Next up: the quiz, ${t.quiz.length} quick taps to find your vibe ✨`) : left === 0 ? (nl ? "Laatste stapje, bijna aan tafel 🥂" : "Last little step, almost at the table 🥂") : left === 1 ? (nl ? "Nog 1 stapje 💕" : "1 more step 💕") : (nl ? `Nog ${left} stapjes 💕` : `${left} more steps 💕`); })()}</p>
      </div>
      <div className="fstep" data-page="0" hidden={page !== 0}>
      {upcoming.length > 0 && (
        <fieldset className="field full"><legend>{t.j_event}</legend>
          <div className="pills">
            {upcoming.map((e) => (
              <label key={e.id}><input type="radio" name="event" value={e.id} checked={eventId === e.id} onChange={() => setEventId(e.id)} />
                <span>{fmtDate(e.date)}{isFull(e.id) ? ` · ${t.j_event_wait}` : ""}</span></label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="field"><label className="l" htmlFor="fn">{t.j_name}</label><input id="fn" name="name" type="text" autoComplete="given-name" required /></div>
      <div className="field"><label className="l" htmlFor="fe">{t.j_email}</label><input id="fe" name="email" type="email" autoComplete="email" required /><small style={{ display: "block", marginTop: 4, fontSize: 12, opacity: 0.7 }}>{lang === "nl" ? "Maak je je aanmelding niet af? Dan sturen we je één keer een herinnering." : "Don't finish your sign-up? We'll send you one reminder."}</small></div>
      {nav()}
      </div>
      <div className="fstep" data-page="1" hidden={page !== 1}>
      <fieldset className="field full quiz" id="quiz">
        <legend><span className="kicker">{t.q_kicker}</span> {t.q_title}</legend>
        <p className="quiz-intro">{t.q_intro}</p>
        {(() => {
          const qi = Math.min(step, t.quiz.length - 1);
          const [q, opts] = t.quiz[qi];
          const done = answers.every((a) => a !== null);
          if (done && step >= t.quiz.length) return null;
          return (
            <div className="quiz-q quiz-step" key={qi}>
              <div className="quiz-nav">
                <button type="button" className="quiz-back" onClick={() => setStep((s) => Math.max(0, Math.min(s, t.quiz.length - 1) - 1))} disabled={qi === 0} aria-label={lang === "nl" ? "Vorige vraag" : "Previous question"}>←</button>
                <p className="quiz-n">{qi + 1}/{t.quiz.length} · {q as string}</p>
              </div>
              <div className="quiz-bar"><span style={{ width: `${(answers.filter((a) => a !== null).length / t.quiz.length) * 100}%` }} /></div>
              <div className="pills">
                {(opts as string[]).map((o, oi) => (
                  <label key={o}>
                    <input type="radio" name={`q${qi}`} value={oi} checked={answers[qi] === oi}
                      onChange={() => { setAnswers((a) => a.map((v, i) => (i === qi ? oi : v))); setTimeout(() => setStep(qi + 1), qi === t.quiz.length - 1 ? 650 : 110); }} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        })()}
        {answers.every((a) => a !== null) && step >= t.quiz.length && (
          <button type="button" className="quiz-redo" onClick={() => setStep(t.quiz.length - 1)}>← {lang === "nl" ? "Antwoord aanpassen" : "Change an answer"}</button>
        )}
        <div className={`quiz-result${typeInfo ? " on" : ""}`} aria-live="polite">
          {typeInfo && traits ? (() => {
            const L = t.q_letters as Record<string, string>;
            const cols = ["#F2A7B8", "#E8503C", "#9DB48A", "#F6D58E"];
            const w = traits.code.split("").map((ch, k) => ({ ch, k, s: Math.max(traits.pct[k], 100 - traits.pct[k]) }));
            const tot = w.reduce((a, b) => a + b.s, 0);
            let acc = 0;
            const grad = w.map((x) => { const a = (acc / tot) * 360; acc += x.s; return `${cols[x.k]} ${a}deg ${(acc / tot) * 360}deg`; }).join(",");
            return (<div className="vibe">
              <div className="vibe-ring" style={{ background: `conic-gradient(${grad})` }}><span>{traits.code}</span></div>
              <div className="vibe-txt">
                <small>{t.q_result}</small><b className="vibe-name">{w.map((x) => L[x.ch]).join(" · ")}</b><span>{typeInfo[1]}</span>
                <ul className="vibe-legend">{w.map((x) => <li key={x.k}><i style={{ background: cols[x.k] }} />{x.ch} · {L[x.ch]} <em>{x.s}%</em></li>)}</ul>
                <p className="vibe-soft">{t.q_soft}</p>
              </div>
            </div>);
          })() : <span>☕ {answers.filter((a) => a !== null).length}/{t.quiz.length}</span>}
        </div>
      </fieldset>
      {nav()}
      </div>
      <div className="fstep" data-page="2" hidden={page !== 2}>
      <div className="field"><label className="l" htmlFor="fa">{t.j_age}</label><input id="fa" name="age" type="number" inputMode="numeric" min={18} max={99} placeholder={t.j_age_ph} required /></div>
      <fieldset className="field full"><legend>{lang === "nl" ? "Welke taal spreek je zelf het liefst?" : "Which language do you speak most comfortably?"}</legend><p style={{ margin: "-2px 0 8px", fontSize: 13, opacity: 0.75 }}>{lang === "nl" ? "Hierin sturen we je ook onze mails." : "We'll also send you our e-mails in this language."}</p>
        <div className="pills">{([["nl", lang === "nl" ? "Nederlands" : "Dutch"], ["en", lang === "nl" ? "Engels" : "English"], ["other", lang === "nl" ? "Een andere taal" : "Another language"]] as const).map(([v, o], i) => (<label key={v}><input type="radio" name="speaks" value={v} required={i === 0} defaultChecked={formLang !== lang0 && v === formLang} onChange={() => { if (v === "nl" || v === "en") setFormLang(v); }} /><span>{o}</span></label>))}</div></fieldset>
      <fieldset className="field full"><legend>{t.j_lang}</legend><p style={{ margin: "-2px 0 8px", fontSize: 13, opacity: 0.75 }}>{lang === "nl" ? "Niet welke taal je spreekt, maar aan wat voor tafel je graag zit." : "Not which language you speak, but which table you'd like to sit at."}</p>{pills("language", [t.j_lang_both, t.j_lang_nl, t.j_lang_en], "radio")}</fieldset>
      <div className="field full">
        <label className="l" htmlFor="ff">{t.j_field}</label>
        <select id="ff" name="field" required defaultValue="" onChange={(e) => setFieldOther(e.currentTarget.value === t.j_fields[t.j_fields.length - 1])}>
          <option value="">{t.j_choose}</option>
          {t.j_fields.map((x) => <option key={x}>{x}</option>)}
        </select>
        {fieldOther && <input name="field_other" type="text" maxLength={100} placeholder={t.j_field_other} required style={{ marginTop: 8 }} />}
      </div>
      <div className="field full"><label className="l" htmlFor="fhb">{t.j_hobbies}</label><textarea id="fhb" name="hobbies" rows={4} maxLength={1500} placeholder={t.j_hobbies_ph} required /></div>
      {nav()}
      </div>
      <div className="fstep" data-page="3" hidden={page !== 3}>
      <PhoneInput lang={lang} label={t.j_phone} />
      <p style={{ margin: "-6px 0 12px", fontSize: 13, opacity: 0.75 }}>{lang === "nl" ? "Zo kunnen we je een appje sturen als je mail in de spam belandt of er iets verandert aan je tafel. Nooit reclame, beloofd 💕" : "So we can send you a quick message if our e-mail ends up in spam or something changes at your table. Never ads, promise 💕"}</p>
      <small className="hint" style={{ marginTop: -6, gridColumn: "1 / -1" }}>{t.j_contact_note}</small>
      <div className="field full"><label className="l" htmlFor="fw">{t.j_wish}</label><textarea id="fw" name="table_wish" rows={3} maxLength={500} placeholder={t.j_wish_ph} required /></div>
      <fieldset className="field full"><legend>{t.j_found}</legend><div onChange={(e) => { const el = e.target as HTMLInputElement; if (el.name === "found_via") setFoundOther(el.value === t.j_found_opts[t.j_found_opts.length - 1]); }}>{pills("found_via", t.j_found_opts, "radio")}</div>
        {foundOther && <input name="found_other" type="text" maxLength={120} minLength={2} required autoFocus placeholder={lang === "nl" ? "Vertel, hoe dan?" : "Tell us, how?"} onInvalid={(e) => e.currentTarget.setCustomValidity(lang === "nl" ? "Vertel even hoe je ons vond 💕" : "Tell us how you found us 💕")} onInput={(e) => e.currentTarget.setCustomValidity("")} style={{ marginTop: 8 }} />}</fieldset>
      <div className="field full"><label className="l" htmlFor="fi">{t.j_insta}</label><div className="at-input"><span aria-hidden="true">@</span><input id="fi" name="instagram" type="text" placeholder={lang === "nl" ? "jouwnaam" : "yourname"} autoComplete="off" autoCapitalize="none" spellCheck={false} onInput={(e) => { const el = e.currentTarget; if (el.value.startsWith("@")) el.value = el.value.replace(/^@+/, ""); }} /></div></div>
      <fieldset className="field full"><legend>{t.j_hoping}</legend>
        <div className="pills">
          {t.j_hopes.map((o, i) => (
            <label key={o}><input type="checkbox" name="hoping" value={o} required={i === 0 && hopeN === 0} onChange={(e) => { if (i === t.j_hopes.length - 1) setHopeOther(e.currentTarget.checked); setHopeN(e.currentTarget.form?.querySelectorAll("input[name=hoping]:checked").length || 0); }} /><span>{o}</span></label>
          ))}
        </div>
        {hopeOther && <input name="hope_other" type="text" maxLength={200} placeholder={t.j_hope_other} required style={{ marginTop: 8 }} />}
      </fieldset>
      {nav()}
      </div>
      <div className="fstep" data-page="4" hidden={page !== 4}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="vh" aria-hidden="true" />
      {!waitlist && promo?.startsWith("GUEST-") && <div className="price-box">
        <h4>{lang === "nl" ? "Jouw uitnodiging" : "Your invitation"}</h4>
        <div className="r"><span>{t.pr_seat}</span><span>{lang === "nl" ? "Gratis" : "Free"}</span></div>
        <div className="r t"><span>{lang === "nl" ? "Je bent onze gast 💕" : "You're our guest 💕"}</span><span>€0</span></div>
      </div>}
      {!waitlist && !promo?.startsWith("GUEST-") && <div className="price-box">
        <h4>{t.pr_title}</h4>
        <div className="r"><span>{t.pr_seat}</span><span>€{PRICE.seat}</span></div>
        <div className="r"><span>{t.pr_service}</span><span>€{PRICE.service}</span></div>
        <div className="r"><span>{t.pr_vat}</span><span>€{PRICE.vat}</span></div>
        <div className="r t"><span>{t.pr_total}</span><span style={promo || invite ? { textDecoration: "line-through", opacity: 0.55 } : undefined}>€{PRICE.total}</span></div>
        {promo && !invite && <div className="r promo-row"><span>{lang === "nl" ? "Kortingscode " : "Discount code "}<button type="button" onClick={() => { navigator.clipboard?.writeText(promo).catch(() => {}); track("promo", "copied", undefined, promo.slice(0, 20)); }} title={lang === "nl" ? "Kopieer code" : "Copy code"} style={{ font: "inherit", fontWeight: 700, background: "none", border: "1px dashed currentColor", borderRadius: 8, padding: "0 6px", cursor: "pointer", color: "inherit" }}>{promo} ⧉</button></span><span>{promo.startsWith("GUEST-") ? (lang === "nl" ? "Gratis, je bent onze gast 💕" : "Free, you're our guest 💕") : "-10%"}</span></div>}
        {!promo && !invite && !ref && <div className="r promo-row" style={{ flexWrap: "wrap", gap: 8 }}>
          <input aria-label={lang === "nl" ? "Kortingscode" : "Discount code"} placeholder={lang === "nl" ? "Kortingscode?" : "Discount code?"} value={codeIn} onChange={(e) => { setCodeIn(e.target.value.toUpperCase()); setCodeErr(""); }} style={{ flex: "1 1 140px", minWidth: 0, padding: "8px 12px", borderRadius: 10, border: "1.5px dashed var(--pink)", font: "inherit", textTransform: "uppercase" }} />
          <button type="button" onClick={async () => { const c = codeIn.trim().toUpperCase(); if (!/^[A-Z0-9-]{4,30}$/.test(c)) { setCodeErr(lang === "nl" ? "Deze kortingscode kennen we niet." : "We don't recognise this discount code."); return; } const st = await fetch(`/api/promo-state?code=${encodeURIComponent(c)}`).then((r) => r.json()).then((d) => d?.state).catch(() => null); if (st === "ok") { setPromo(c); track("promo", "typed", undefined, c.slice(0, 20)); } else setCodeErr(st === "expired" ? (lang === "nl" ? "Deze kortingscode is verlopen." : "This discount code has expired.") : st === "used" ? (lang === "nl" ? "Deze kortingscode is al gebruikt." : "This discount code has already been used.") : (lang === "nl" ? "Deze kortingscode kennen we niet." : "We don't recognise this discount code.")); }} style={{ padding: "8px 14px", borderRadius: 10, border: 0, background: "var(--wine)", color: "#fff", font: "inherit", fontWeight: 700, cursor: "pointer" }}>{lang === "nl" ? "Toepassen" : "Apply"}</button>
          {codeErr && <small role="alert" style={{ flexBasis: "100%", color: "var(--tomato)" }}>{codeErr}</small>}
        </div>}
        {(invite || ref) && <div className="r promo-row"><span>{lang === "nl" ? "Vriendinnenkorting" : "Friends discount"}</span><span>{invite ? `-${invite.pct}%` : (lang === "nl" ? "10% of 15%" : "10% or 15%")}</span></div>}
        {(() => { const pct = invite ? invite.pct : promo ? 10 : 0; if (!pct) return null; const tot = Number(PRICE.total); const off = Math.round(tot * pct) / 100; const eur = (n: number) => "€" + (lang === "nl" ? n.toFixed(2).replace(".", ",") : n.toFixed(2));
          return <><div className="r"><span>{lang === "nl" ? `Korting (${pct}%)` : `Discount (${pct}%)`}</span><span>-{eur(off)}</span></div>
          <div className="r t" style={{ borderTop: "2px solid currentColor", paddingTop: 8 }}><span>{lang === "nl" ? "Jij betaalt" : "You pay"}</span><span>{eur(tot - off)}</span></div></>; })()}
        <small>{t.pr_note}</small>
        <p className="pay-hint">{lang === "nl" ? <>💳 Het makkelijkst betaal je met <b>iDEAL | Wero</b>, direct via je eigen bank.</> : <>💳 Pay with <b>iDEAL | Wero</b> if you have a Dutch bank account, or with your card or Apple Pay.</>}</p>
      </div>}
      {ref && !waitlist && <div className="full field friends-box" style={{ background: "#fff", border: "2px dashed var(--pink)", borderRadius: 16, padding: "16px 18px" }}>
        <b>{lang === "nl" ? `Hoi ${ref.name}! Tot 15% korting: vertel het aan 1 of 2 nieuwe vriendinnen 👯` : `Hi ${ref.name}! Up to 15% off: tell 1 or 2 new friends 👯`}</b>
        <small style={{ display: "block", margin: "4px 0 10px" }}>{lang === "nl" ? "Met 1 vriendin krijgen jullie allebei 10% korting, met 2 vriendinnen jullie alle drie 15%. Zij mogen zelf hun datum kiezen. Alleen voor meiden die nog nooit bij ons waren." : "With 1 friend you both get 10% off, with 2 friends all three of you get 15%. They can pick their own date. Only for girls who haven't joined us before."}</small>
        <input name="friend1" type="email" placeholder={lang === "nl" ? "E-mail vriendin 1" : "Friend 1 e-mail"} style={{ marginBottom: 8, width: "100%" }} />
        <input name="friend2" type="email" placeholder={lang === "nl" ? "E-mail vriendin 2 (mag leeg)" : "Friend 2 e-mail (optional)"} style={{ width: "100%" }} />
        <label style={{ display: "flex", gap: 8, marginTop: 10, alignItems: "center" }}><input type="checkbox" name="together" defaultChecked /> <span>{lang === "nl" ? "Kiezen we dezelfde datum? Zet ons dan samen aan één tafel" : "If we pick the same date, put us together at one table"}</span></label>
        {refErr && <p style={{ color: "var(--tomato)", marginTop: 8 }}>{refErr}</p>}
      </div>}
      {cancelled && <p className="full" style={{ color: "var(--tomato)" }}>{lang === "nl" ? "Je betaling is niet afgerond, dus je plek is nog niet vast. Probeer het gerust opnieuw." : "Your payment wasn\u2019t completed, so your seat isn\u2019t booked yet. Feel free to try again."}</p>}
      <label className="consent full field" style={{ flexDirection: "row" }}>
        <input type="checkbox" name="newsletter" defaultChecked onChange={(e) => track("form", e.currentTarget.checked ? "news_on" : "news_off")} />
        <span>{t.j_news}</span>
      </label>
      <label className="consent full field" style={{ flexDirection: "row" }}>
        <input type="checkbox" name="consent" required />
        <span>{linkify(t.j_consent, lang)}</span>
      </label>
      <div className="full field" style={{ alignItems: "flex-start" }}>
        <button className="btn btn-wine" type="submit" disabled={state === "sending"}>{state === "sending" ? "…" : waitlist ? t.j_submit_wait : t.j_submit}</button>
        {state === "error" && <p style={{ color: "var(--tomato)", marginTop: 8 }}>{t.j_error}</p>}
        {refErr && !ref && <p role="alert" style={{ color: "var(--tomato)", marginTop: 8, fontWeight: 600 }}>{refErr}</p>}
        {!waitlist && <small className="hint" style={{ marginTop: 8 }}>{lang === "nl" ? "Je krijgt af en toe een mailtje over nieuwe meetups. Afmelden kan altijd, met één klik." : "We'll occasionally e-mail you about new meetups. Unsubscribe anytime, in one click."}</small>}
      </div>
      {nav(true)}
      </div>
    </form>
  );
}
