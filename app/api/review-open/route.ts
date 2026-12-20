import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";

/** Open review form (/review without a personal link): for guests who did not book through the site, e.g. the launch. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const s = (k: string, n: number) => (typeof b?.[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");
  const rating = Number(b?.rating);
  if (!b || !s("name", 40) || !(rating >= 1 && rating <= 5) || s("website", 50)) return NextResponse.json({ ok: false }, { status: 400 });
  const ok = await rpc<boolean>("submit_review_open", {
    p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_name: s("name", 40), p_event: s("event", 20), p_rating: rating,
    p_match: Number(b.match) || null, p_again: s("again", 10) || null, p_best: s("best", 10) || null,
    p_comment: s("comment", 600), p_quote_ok: b.quote_ok === true, p_source: s("src", 40),
  }).catch(() => false);
  return NextResponse.json({ ok: !!ok }, { status: ok ? 200 : 400 });
}
