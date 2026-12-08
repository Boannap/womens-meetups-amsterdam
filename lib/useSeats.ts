"use client";
import { useEffect, useState } from "react";
import type { MeetupEvent } from "./site";

/**
 * Live seat counts and open tables per date. Every date starts with ONE open table (6 seats);
 * Boanna opens more (max 4, the tables listed in events.json) from the dashboard. Full = waitlist.
 */
export type SeatData = { seats: Record<string, number>; open: Record<string, number>; level?: Record<string, number> };
export function useSeats(): SeatData {
  const [data, setData] = useState<SeatData>({ seats: {}, open: {} });
  useEffect(() => {
    fetch("/api/seats").then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setData({ seats: d.seats ?? {}, open: d.open ?? {}, level: d.level ?? {} })).catch(() => {});
  }, []);
  return data;
}
export const openTables = (e: MeetupEvent, d: SeatData) => Math.max(1, Math.min(e.tables.length, d.open[e.id] ?? 1));
// Boanna takes signups up to the max (all tables x 6) and divides them over tables herself.
export const capacity = (e: MeetupEvent, _d: SeatData) => e.tables.length * 6;
export const takenTotal = (e: MeetupEvent, d: SeatData) => Math.max(e.tables.reduce((n, tb) => n + tb.taken, 0), d.seats[e.id] ?? 0);
export const isEventFull = (e: MeetupEvent, d: SeatData) => !!e.soldOut || takenTotal(e, d) >= capacity(e, d);

/** Honest urgency text (only when it is really filling up). */
export const urgency = (e: MeetupEvent, d: SeatData, nl: boolean) => {
  const l = d.level?.[e.id] ?? 0;
  if (e.urgency) return nl ? e.urgency.nl : e.urgency.en;
  return l >= 2 ? (nl ? "Bijna vol, nog maar een paar plekken!" : "Almost full, just a few seats left!")
    : l >= 1 ? (nl ? "De plekjes gaan hard, wees er snel bij!" : "Seats are going fast, be quick!")
    : (nl ? "Zorg dat je nog een plekje hebt!" : "Make sure you grab a seat!");
};
