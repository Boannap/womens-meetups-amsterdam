import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";
import events from "@/lib/events.json";

/** Only whether a date is full (never the real number of signups). Full = all tables x 6 taken. Cached for a minute. */
export async function GET() {
  const data = await rpc<{ seats: Record<string, number>; open: Record<string, number> }>("public_seats", {});
  const seats: Record<string, number> = {};
  for (const e of events as { id: string; tables: unknown[] }[]) {
    const cap = e.tables.length * 6;
    seats[e.id] = (data?.seats?.[e.id] ?? 0) >= cap ? cap : 0;
  }
  return NextResponse.json({ seats, open: {} }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
