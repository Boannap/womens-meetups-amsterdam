import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { rpc } from "@/lib/supa";

/** Secret part of the webhook URL (?k=...), derived from the server token, so only Resend knows the full address. */
export const hookKey = () => createHmac("sha256", process.env.PAYMENT_WEBHOOK_TOKEN ?? "x").update("resend-hook").digest("hex").slice(0, 24);

const KNOWN: Record<string, string> = {
  "email.sent": "sent", "email.delivered": "delivered", "email.delivery_delayed": "delivery_delayed",
  "email.bounced": "bounced", "email.complained": "complained", "email.failed": "failed",
};

/** Resend reports what happened to each mail (delivered, bounced, ...). We store it so the dashboard shows "Aangekomen". */
export async function POST(req: Request) {
  const k = new URL(req.url).searchParams.get("k") ?? "";
  const want = hookKey();
  if (k.length !== want.length || !timingSafeEqual(Buffer.from(k), Buffer.from(want))) return NextResponse.json({ ok: false }, { status: 401 });
  const ev = (await req.json().catch(() => null)) as { type?: string; created_at?: string; data?: { email_id?: string; to?: string[] | string; subject?: string; created_at?: string } } | null;
  const status = KNOWN[ev?.type ?? ""];
  if (!status || !ev?.data?.email_id) return NextResponse.json({ ok: true, ignored: true });
  const to = Array.isArray(ev.data.to) ? ev.data.to[0] : ev.data.to ?? null;
  await rpc("mail_status", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_resend_id: ev.data.email_id, p_status: status, p_to: to, p_subject: ev.data.subject ?? null, p_at: ev.data.created_at ?? null }).catch(() => null);
  return NextResponse.json({ ok: true });
}
