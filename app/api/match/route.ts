import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";

/** Saves a match quiz for a guest of a table Boanna filled herself. Same name for the same date updates (no doubles). */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b.name !== "string" || !b.name.trim()) return NextResponse.json({ ok: false }, { status: 400 });
  const ok = await rpc<boolean>("launch_match_add", { p: b }).catch(() => false);
  return NextResponse.json({ ok: !!ok }, { status: ok ? 200 : 400 });
}
