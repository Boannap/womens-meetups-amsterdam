import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";

/** Remembers how far someone got in the sign-up form (e-mail, name, date, page) for one "finish your match" reminder. */
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  await rpc("lead_upsert", { p_email: s(b.email, 160), p_name: s(b.name, 80) || null, p_event: s(b.event_id, 40) || null, p_lang: b.lang === "nl" ? "nl" : "en", p_page: Number(b.page) || 0 }).catch(() => null);
  return NextResponse.json({ ok: true });
}
