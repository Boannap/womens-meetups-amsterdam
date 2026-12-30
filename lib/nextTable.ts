/**
 * The next table a new girl can still book: in the future, not Boanna's own-guests edition, not sold out
 * and not full (same rule as the website: all tables x 6 taken, via public_seats).
 * Used by the big "pick your table" button in mails and by the Facebook short links (/fb, /fbgroep).
 */
import events from "./events.json";
import { rpc } from "./supa";

type Ev = { id: string; date: string; ownGuests?: boolean; soldOut?: boolean; tables?: { taken?: number }[] };
export type NextTable = { id: string; date: string };

export function pickNextTable(seats: Record<string, number> = {}, now = new Date()): NextTable | null {
  for (const e of [...(events as Ev[])].sort((a, b) => a.date.localeCompare(b.date))) {
    if (e.ownGuests || e.soldOut || new Date(e.date) <= now) continue;
    const cap = (e.tables?.length || 1) * 6;
    const taken = Math.max((e.tables || []).reduce((n, t) => n + (t.taken || 0), 0), seats[e.id] ?? 0);
    if (taken < cap) return { id: e.id, date: e.date };
  }
  return null;
}

/** Live version: asks Supabase how full each date is, but never waits longer than 1.5 s (then events.json alone). */
export async function nextTable(now = new Date()): Promise<NextTable | null> {
  const seats = await Promise.race([
    rpc<{ seats: Record<string, number> }>("public_seats", {}).then((d) => d?.seats ?? {}).catch(() => ({})),
    new Promise<Record<string, number>>((ok) => setTimeout(() => ok({}), 1500)),
  ]);
  return pickNextTable(seats, now);
}

/** "zo 10 januari" / "Sun 10 January" */
export const shortDay = (iso: string, nl: boolean) =>
  new Intl.DateTimeFormat(nl ? "nl-NL" : "en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: "Europe/Amsterdam" }).format(new Date(iso)).replace(/\.$/, "").replace(/^(\w+)\.? /, "$1 ").replace(",", "");
