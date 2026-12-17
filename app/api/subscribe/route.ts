import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";
import { sendNewsletterWelcome } from "@/lib/customerMail";

/** Footer mailing list: save the address and send the welcome mail once. */
const str = (v: unknown, max = 160) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (str(b.website)) return NextResponse.json({ ok: true }); // honeypot
  const email = str(b.email).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: "email" }, { status: 400 });
  const r = await rpc<{ ok: boolean; id?: string; welcome?: boolean }>("newsletter_subscribe", { p_email: email, p_name: str(b.name, 80), p_lang: b.lang === "nl" ? "nl" : "en", p_source: str(b.source, 40) || "footer" });
  if (!r?.ok) return NextResponse.json({ error: "save failed" }, { status: 500 });
  if (r.welcome && r.id) await sendNewsletterWelcome(r.id).catch(() => false);
  return NextResponse.json({ ok: true });
}
