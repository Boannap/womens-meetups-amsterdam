/**
 * Suggested table plan for one meetup date. Used in Boanna's own mails and dashboard; she makes the final call.
 *
 * Rules, in order of weight:
 * 1. As few tables as possible (6 per table). A new table only when there are more than 6, or when needs really differ.
 * 2. Language: "only Dutch" and "only English" are not put together if it can be avoided. "Either is fine" fits anywhere.
 *    A separate Dutch or English table is only suggested once that group can fill most of a table (4+).
 * 3. Age: younger girls together and older girls together (weighs heavily).
 * 3b. Invited friends (same invite code) always sit at the same table.
 * 3c. Shared hobbies or wishes from the written table wish are put together where possible.
 * 4. Energy: a mix of outgoing (E) and quieter (I) at every table, never all talkers or all listeners together.
 * The written table wish is shown with each person, so Boanna can read it and move someone by hand.
 */
import { quizTraits } from "./quiz";

export type Lang = "nl" | "en" | "both";
export type Guest = { name: string; age: number | null; lang: Lang; ei: "E" | "I" | null; code: string; wish: string; group: string; tags: string[] };
export type PlanTable = { guests: Guest[]; lang: "nl" | "en" | "mix"; ages: string; notes: string[] };

const SEATS = 6;

export function langOf(v?: string | null): Lang {
  const s = (v || "").toLowerCase();
  if (/dutch|nederlands/.test(s)) return "nl";
  if (/english|engels/.test(s)) return "en";
  return "both";
}

export function toGuest(p: { name?: string; age?: string | number | null; language?: string | null; quiz?: (number | null)[] | null; quiz_v?: number | null; table_wish?: string | null }): Guest {
  const t = Array.isArray(p.quiz) ? quizTraits(p.quiz, p.quiz_v ?? 3) : null;
  const age = parseInt(String(p.age ?? ""), 10);
  const raw = (p.table_wish || "").trim();
  const m = raw.match(/^\[Genodigde ([^\]]+)\]\s*/);
  const group = m ? m[1].replace(/-\d+$/, "") : "";
  const wish = m ? raw.slice(m[0].length) : raw;
  return { name: (p.name || "?").trim(), age: Number.isFinite(age) ? age : null, lang: langOf(p.language), ei: t ? (t.code[0] as "E" | "I") : null, code: t?.code ?? "", wish, group, tags: interests(wish) };
}

// Rough interest tags from the written wish, so girls with the same hobbies or wishes land together.
const TAGS: [string, RegExp][] = [
  ["creatief", /creati|art|kunst|paint|schilder|draw|teken|craft|design|fotogra|photo/i],
  ["sport", /sport|gym|run|hardlo|yoga|pilates|fitness|tennis|padel|hike|wandel|walk/i],
  ["reizen", /travel|reis|reiz|adventur|avontu|explor/i],
  ["eten & koffie", /food|eten|cook|kok|bak|brunch|coffee|koffie|restaurant|wine|wijn/i],
  ["cultuur", /museum|music|muziek|concert|theat|film|movie|book|boek|read|lees|lezen/i],
  ["nieuw in de stad", /new in|nieuw in|moved|verhuisd|expat|new to/i],
  ["diepe gesprekken", /deep|diep|meaningful|serious|serieu|genuine|echte|real friend/i],
  ["fun & luchtig", /fun|funny|grappig|laugh|lach|easy ?going|relaxed|chill|spontan/i],
];
function interests(w: string): string[] { return TAGS.filter(([, r]) => r.test(w)).map(([k]) => k);
}

function tableCost(g: Guest[]): number {
  if (!g.length) return 0;
  let c = 0;
  const nl = g.filter((x) => x.lang === "nl").length, en = g.filter((x) => x.lang === "en").length;
  if (nl && en) c += 8 * Math.min(nl, en);
  const ages = g.map((x) => x.age).filter((a): a is number => a !== null);
  // Age weighs heavily: younger girls together, older girls together.
  if (ages.length > 1) c += 4 * Math.max(0, Math.max(...ages) - Math.min(...ages) - 4);
  // Shared hobbies or wishes: a small bonus for every pair that shares one.
  for (let a = 0; a < g.length; a++) for (let b = a + 1; b < g.length; b++) c -= 0.6 * g[a].tags.filter((t) => g[b].tags.includes(t)).length;
  const e = g.filter((x) => x.ei === "E").length, i = g.filter((x) => x.ei === "I").length;
  if (g.length >= 3) c += 1.5 * Math.max(0, Math.abs(e - i) - 1);
  return c;
}

/** How many tables: as few as possible, plus one when a language group is big enough for its own table. */
export function tablesNeeded(guests: Guest[]): number {
  const base = Math.max(1, Math.ceil(guests.length / SEATS));
  const nl = guests.filter((g) => g.lang === "nl").length, en = guests.filter((g) => g.lang === "en").length;
  if (base === 1 && nl >= 4 && en >= 4) return 2;
  return base;
}

export function planTables(guests: Guest[], tables = tablesNeeded(guests)): PlanTable[] {
  const n = Math.max(1, tables);
  // Start: sort by language, then age, and deal out in blocks so tables start language-homogeneous.
  const order = [...guests].sort((a, b) => ({ nl: 0, both: 1, en: 2 }[a.lang] - { nl: 0, both: 1, en: 2 }[b.lang]) || ((a.age ?? 99) - (b.age ?? 99)));
  const sizes = Array.from({ length: n }, (_, i) => Math.floor(order.length / n) + (i < order.length % n ? 1 : 0));
  const t: Guest[][] = []; let k = 0;
  for (const s of sizes) { t.push(order.slice(k, k + s)); k += s; }
  // Improve by swapping two people between tables while it lowers the total cost.
  const split = () => { let p = 0; const seen: Record<string, number> = {}; t.forEach((g, ti) => g.forEach((x) => { if (!x.group) return; if (x.group in seen && seen[x.group] !== ti) p += 100; else seen[x.group] = ti; })); return p; };
  const total = () => t.reduce((a, g) => a + tableCost(g), 0) + split();
  let best = total(), improved = true, guard = 0;
  while (improved && guard++ < 200) {
    improved = false;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++)
      for (let i = 0; i < t[a].length; i++) for (let j = 0; j < t[b].length; j++) {
        [t[a][i], t[b][j]] = [t[b][j], t[a][i]];
        const c = total();
        if (c < best - 1e-9) { best = c; improved = true; } else [t[a][i], t[b][j]] = [t[b][j], t[a][i]];
      }
  }
  return t.map((g) => {
    const nl = g.filter((x) => x.lang === "nl").length, en = g.filter((x) => x.lang === "en").length;
    const lang: PlanTable["lang"] = nl && !en ? "nl" : en && !nl ? "en" : !nl && !en ? "mix" : en >= nl ? "en" : "nl";
    const ages = g.map((x) => x.age).filter((a): a is number => a !== null);
    const notes: string[] = [];
    if (nl && en) notes.push(`${lang === "en" ? nl : en} wil liever ${lang === "en" ? "Nederlands" : "Engels"}`);
    if (ages.length > 1 && Math.max(...ages) - Math.min(...ages) > 5) notes.push(`leeftijd ${Math.max(...ages) - Math.min(...ages)} jaar uit elkaar`);
    const e = g.filter((x) => x.ei === "E").length, i = g.filter((x) => x.ei === "I").length;
    if (e + i >= 3 && (e === 0 || i === 0)) notes.push(e ? "alleen extraverte meiden" : "alleen rustigere meiden");
    return { guests: g, lang, ages: ages.length ? (Math.min(...ages) === Math.max(...ages) ? `${ages[0]}` : `${Math.min(...ages)}-${Math.max(...ages)}`) : "", notes };
  });
}

export const LANG_NL: Record<PlanTable["lang"], string> = { nl: "Nederlands", en: "Engels", mix: "NL of EN" };
