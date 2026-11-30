/**
 * Personality quiz: 8 questions (since 30 Nov 2026; earlier sign-ups answered the old 10, which still work), 4 answers each. Every answer nudges two scales:
 * energy (+ outgoing, - quiet) and talk (+ deep, - light/adventurous).
 * The two scales give one of four tablemate types, used to match tables.
 */
export type TypeKey = "chatter" | "connector" | "explorer" | "listener";

// [energy, deep] per answer, per question.
const SCORES_V1: [number, number][][] = [
  [[2, 0], [-1, 2], [-1, 0], [1, -2]],
  [[2, -1], [-2, 0], [0, -1], [-1, 2]],
  [[0, 2], [1, -2], [0, 0], [0, 1]],
  [[2, -1], [-1, 0], [0, 2], [-2, 0]],
  [[2, -1], [-2, 1], [0, -2], [-1, 2]],
  [[2, 0], [-1, 0], [-1, 1], [0, -1]],
  [[2, -2], [-2, 2], [0, -2], [1, 1]],
  [[2, -2], [0, 2], [-2, 0], [1, -1]],
  [[-1, 2], [2, -1], [1, -2], [0, 0]],
  [[1, -2], [0, 2], [0, -1], [-1, 1]],
];
// The current 8 questions: [energy, deep] per answer.
const SCORES_V2: [number, number][][] = [
  [[2, 0], [-2, 0], [1, 2], [2, -2]],
  [[2, -1], [-2, 0], [-1, 2], [-1, 0]],
  [[0, 2], [-1, 2], [-1, -1], [1, -2]],
  [[2, -1], [-2, 0], [0, 2], [-1, 0]],
  [[0, 2], [2, -2], [-1, 1], [1, -1]],
  [[-1, 2], [2, -1], [-1, -2], [1, 0]],
  [[0, 0], [1, -1], [-1, 1], [0, 0]],
  [[2, -1], [-2, 0], [-1, -1], [-1, -1]],
];
const SCORES = SCORES_V2;
export const QUIZ_LENGTH = SCORES.length;
const scoresFor = (n: number) => (n === SCORES_V1.length ? SCORES_V1 : n === SCORES_V2.length ? SCORES_V2 : null);

export function quizType(answers: (number | null)[]): TypeKey | null {
  const S = scoresFor(answers.length);
  if (!S || answers.some((a) => a === null || a < 0 || a > 3)) return null;
  let energy = 0, deep = 0;
  answers.forEach((a, i) => { const [e, d] = S[i][a as number]; energy += e; deep += d; });
  const outgoing = energy > 0 || (energy === 0 && answers[0] === 0);
  const deepTalk = deep >= 0;
  if (outgoing) return deepTalk ? "connector" : "chatter";
  return deepTalk ? "listener" : "explorer";
}

/**
 * Softer 4-letter vibe (E/I, N/S, F/T, P/J), like the well-known 16 personality letters.
 * Per answer: [E+ / I-, N+ / S-, F+ / T-, P+ / J-]. Only an indication, never final.
 */
const TRAITS_V1: [number, number, number, number][][] = [
  [[2, 0, 0, 1], [-1, 1, 2, 0], [-1, 0, 0, -1], [1, -1, 0, 1]],
  [[2, 0, 0, 1], [-2, 0, 0, -1], [0, 2, 0, 1], [-1, 0, 2, 0]],
  [[0, 1, 2, 0], [1, -2, 0, 0], [0, 0, 0, 1], [0, 2, -2, -1]],
  [[2, 0, 0, 0], [-1, 0, -1, 0], [0, 1, 1, 0], [-2, 0, 0, 0]],
  [[2, -1, 0, -1], [-2, 1, 0, 0], [0, 1, 0, 2], [-1, 0, 2, -1]],
  [[2, 0, 0, 1], [-1, 0, 0, 0], [-1, 0, 0, 1], [0, 0, 1, -1]],
  [[2, 0, 0, 1], [-2, 0, 1, -1], [1, 1, 0, 2], [0, 0, 2, -1]],
  [[2, 0, 0, 1], [0, 1, 1, -1], [-2, -1, 0, 0], [1, 0, 0, 2]],
  [[-1, 1, 1, 0], [2, 0, 0, 0], [1, -1, -1, 1], [0, 0, 0, 0]],
  [[1, 0, 0, 2], [0, 1, 2, 0], [0, 2, 0, 1], [-1, -1, 1, -2]],
];

// Current 8 questions: [E+ / I-, N+ / S-, F+ / T-, P+ / J-].
const TRAITS_V2: [number, number, number, number][][] = [
  [[2, 0, 0, 1], [-2, 0, 1, 0], [1, 1, 1, 0], [2, -1, 0, 1]],
  [[2, 0, 0, 1], [-2, 0, 0, -1], [-1, 1, 1, 0], [-1, 0, 0, 0]],
  [[0, 2, 0, -1], [-1, 1, 2, 0], [1, 0, 0, 1], [1, -2, -1, 1]],
  [[2, 0, 0, 1], [-2, 0, 0, 0], [0, 1, 1, 0], [-1, 0, 0, -1]],
  [[0, 0, -2, -1], [2, -1, 0, 2], [-1, 1, 2, 0], [1, 2, 0, 1]],
  [[-1, 0, 2, 0], [2, 0, 0, 1], [0, 1, 0, 2], [1, 0, 0, 0]],
  [[0, 0, 0, -2], [1, 0, 0, 2], [-1, 0, 0, -2], [0, 0, 0, 1]],
  [[2, -1, 0, 1], [-2, 1, 1, -1], [0, 2, 0, 1], [0, -2, -1, -1]],
];
const traitsFor = (n: number) => (n === TRAITS_V1.length ? TRAITS_V1 : n === TRAITS_V2.length ? TRAITS_V2 : null);

export type Traits = { code: string; pct: [number, number, number, number] };

/** pct = how far towards E, N, F, P (0-100). */
export function quizTraits(answers: (number | null)[]): Traits | null {
  const TRAITS = traitsFor(answers.length);
  if (!TRAITS || answers.some((a) => a === null || a < 0 || a > 3)) return null;
  const sum = [0, 0, 0, 0], max = [0, 0, 0, 0];
  answers.forEach((a, i) => {
    TRAITS[i][a as number].forEach((v, k) => { sum[k] += v; });
    for (let k = 0; k < 4; k++) max[k] += Math.max(...TRAITS[i].map((o) => Math.abs(o[k])));
  });
  const pct = sum.map((s, k) => Math.round(50 + (50 * s) / (max[k] || 1))) as Traits["pct"];
  const type = quizType(answers);
  const e = type === "chatter" || type === "connector";
  pct[0] = e ? Math.max(pct[0], 52) : Math.min(pct[0], 48);
  const code = (e ? "E" : "I") + (pct[1] >= 50 ? "N" : "S") + (pct[2] >= 50 ? "F" : "T") + (pct[3] >= 50 ? "P" : "J");
  return { code, pct };
}

/** Question texts of the old 10-question quiz (Dutch), to show answers of sign-ups from before 30 Nov 2026. */
export const LEGACY_QUIZ_NL: [string, string[]][] = [["Op een feestje ben jij meestal…", ["midden in de groep", "diep in gesprek met één persoon", "eerst even rondkijken, dan aanhaken", "bij de snacks met de grappigste verhalen"]], ["Na een drukke week laad jij op met…", ["een avondje uit met vriendinnen", "een rustige avond op de bank", "iets nieuws: een museum, een wandeling, een markt", "lang bijkletsen met één vriendin"]], ["Jouw favoriete soort gesprek…", ["dromen, gevoelens en het leven", "grappige verhalen en wat er nieuw is in de stad", "van alles een beetje", "ideeën, plannen en nieuwe dingen leren"]], ["Een stilte aan tafel voelt…", ["ongemakkelijk, ik vul hem op", "prima, even ademhalen", "als een kans voor een diepere vraag", "ik wacht tot iemand anders iets zegt"]], ["Jouw perfecte zondag in Amsterdam…", ["brunchen met een grote groep", "een boek en koffie in een rustig café", "fietsen naar een plek waar ik nog nooit was", "een lange wandeling met goede gesprekken"]], ["Nieuwe mensen ontmoeten vind jij…", ["makkelijk, ik praat met iedereen", "leuk, als ik eenmaal warm ben", "spannend, maar ik doe het toch", "het fijnst met een vriendin erbij"]], ["Je vriendinnen omschrijven jou als…", ["de gangmaker", "de luisteraar", "de avonturier", "de lieve verbinder"]], ["Een goed plan voor vrijdagavond…", ["dansen tot laat", "uit eten met goede gesprekken", "een film of serie op de bank", "spontaan, zien wat er gebeurt"]], ["In een gesprek ben jij vaker degene die…", ["vragen stelt", "verhalen vertelt", "grapjes maakt", "een beetje van alles"]], ["Waar word jij blij van in een vriendschap?", ["samen gekke dingen doen", "alles met elkaar kunnen delen", "samen nieuwe plekken ontdekken", "er gewoon voor elkaar zijn"]]];
