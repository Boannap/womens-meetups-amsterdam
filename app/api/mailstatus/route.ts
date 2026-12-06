import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";

/** Copies the delivery status of the latest sent e-mails (from Resend) into a private table. Returns only counts, never addresses. */
export async function GET() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ ok: false });
  const r = await fetch("https://api.resend.com/emails?limit=100", { headers: { Authorization: `Bearer ${key}` } }).catch(() => null);
  if (!r?.ok) return NextResponse.json({ ok: false, status: r?.status ?? 0 });
  const j = (await r.json()) as { data?: { to: string[] | string; subject: string; last_event: string; created_at: string }[] };
  const rows = (j.data ?? []).map((e) => ({ to: Array.isArray(e.to) ? e.to[0] : e.to, subject: e.subject, last_event: e.last_event, created_at: e.created_at }));
  const n = await rpc<number>("mail_status_save", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_rows: rows }).catch(() => -2);
  return NextResponse.json({ ok: true, saved: n }, { headers: { "Cache-Control": "no-store" } });
}
