import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";
import { notifyReview, saveReviewPhoto } from "@/lib/notify";

/** Open review form (/review without a personal link): for every guest, also those who did not book through the site. All fields are required. */
const BEST = ["people", "cards", "cafe", "vibe", "other"];
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const s = (k: string, n: number) => (typeof b?.[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");
  const rating = Number(b?.rating), pct = Number(b?.match_pct), age = Number(b?.age);
  const best = Array.isArray(b?.best) ? (b.best as unknown[]).filter((x): x is string => typeof x === "string" && BEST.includes(x)) : [];
  const valid = b && s("name", 40) && Number.isInteger(age) && age >= 16 && age <= 99 && s("event", 20) && rating >= 1 && rating <= 5 && Number.isFinite(pct) && pct >= 0 && pct <= 100
    && ["yes", "maybe", "no"].includes(s("again", 10)) && best.length > 0 && (!best.includes("other") || s("best_other", 80))
    && s("comment", 600) && typeof b.anonymous === "boolean" && !s("website", 50);
  if (!valid) return NextResponse.json({ ok: false }, { status: 400 });
  const res = await rpc<string | null>("submit_review_open3", {
    p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_name: s("name", 40), p_age: age, p_event: s("event", 20), p_rating: rating,
    p_match_pct: Math.round(pct), p_again: s("again", 10), p_best: best, p_best_other: s("best_other", 80),
    p_comment: s("comment", 600), p_anonymous: b.anonymous === true, p_source: s("src", 40),
  }).catch(() => null);
  const ok = !!res;
  // Mail to Boanna's own inbox, only for a newly saved review ("dup" = the same review twice: saved once, mailed once).
  if (res && res !== "dup") await notifyReview({ id: res, name: s("name", 40), age, event: s("event", 20), rating, match_pct: Math.round(pct), again: s("again", 10), best, best_other: s("best_other", 80), comment: s("comment", 600), anonymous: b.anonymous === true, src: s("src", 40) }).catch(() => {});
  if (res && res !== "dup") await saveReviewPhoto(res, b.photo, b.photo_ok).catch(() => {});
  return NextResponse.json({ ok: !!ok }, { status: ok ? 200 : 400 });
}
