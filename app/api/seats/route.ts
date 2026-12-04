import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";
import events from "@/lib/events.json";

/** Only whether a date is full (never the real number of signups). Full = all tables x 6 taken. Cached for a minute. */
export async function GET() {
  const data = await rpc<{ seats: Record<string, number>; open: Record<string, number> }>("public_seats", {});
  const seats: Record<string, number> = {};
  const level: Record<string, number> = {}; // 0 = rustig, 1 = loopt hard (12+), 2 = bijna vol (18+). Never the real number.
  for (const e of events as { id: string; tables: unknown[] }[]) {
    const cap = e.tables.length * 6;
    const n = data?.seats?.[e.id] ?? 0;
    seats[e.id] = n >= cap ? cap : 0;
    level[e.id] = n >= cap - 6 ? 2 : n >= cap / 2 ? 1 : 0;
  }
  return NextResponse.json({ seats, open: {}, level }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
