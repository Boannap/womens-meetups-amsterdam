import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";

// Always fresh, so a review Boanna just approved shows up right away.
export const dynamic = "force-dynamic";
export async function GET() {
  const q = (await rpc<{ id: string; quote: string; first_name: string; rating: number | null; event_id: string | null; photo: string | null }[]>("public_quotes2", {})) ?? [];
  return NextResponse.json(q, { headers: { "Cache-Control": "no-store" } });
}
