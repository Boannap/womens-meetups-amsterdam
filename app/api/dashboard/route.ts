import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";
import { gsc, gscPortfolio } from "@/lib/gsc";

/** Password-protected stats. The password is checked inside the database (bcrypt), never stored in the site. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { password?: string; days?: number; approve?: { id: string; approved: boolean }; photos?: { action: "list" | "delete"; id?: string }; tables?: { event: string; open: number }; site?: string };
  if (!b.password) return NextResponse.json({ error: "wrong password" }, { status: 401 });
  if (b.photos) {
    const r = await fetch(`${process.env.SUPABASE_URL}/functions/v1/meetup-photos`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: "https://womensmeetupsinamsterdam.com" },
      body: JSON.stringify({ password: b.password, action: b.photos.action, id: b.photos.id }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    return NextResponse.json(d, { status: r?.status ?? 502, headers: { "Cache-Control": "no-store" } });
  }
  if (b.approve) {
    const ok = await rpc<boolean>("dashboard_approve", { p_password: b.password, p_review: b.approve.id, p_approved: b.approve.approved });
    return NextResponse.json({ ok: !!ok });
  }
  const days = Math.min(365, Math.max(1, Number(b.days) || 30));
  if (b.site === "portfolio") {
    // Boanna's portfolio (boanna-portfolio.com): eigen statistieken + Google, tegelijk opgehaald. Google max 4 seconden.
    const gQuick = Promise.race([gscPortfolio(days).catch(() => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
    const [stats, google] = await Promise.all([rpc<Record<string, unknown>>("portfolio_stats", { p_password: b.password, p_days: days }), gQuick]);
    if (!stats || stats.error) return NextResponse.json({ error: "wrong password" }, { status: 401 });
    return NextResponse.json({ ...stats, google }, { headers: { "Cache-Control": "no-store" } });
  }
  if (b.tables) await rpc("dashboard_tables", { p_password: b.password, p_event: b.tables.event, p_open: b.tables.open });
  // Everything at once instead of one after the other: much faster. Google Search Console may take at most 4 seconds.
  const gscQuick = Promise.race([gsc(days).catch(() => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
  const [data, extra, google, partners, contacts, priority, photos, tables, referrals, plan, first] = await Promise.all([
    rpc<Record<string, unknown>>("dashboard_stats", { p_password: b.password, p_days: days }),
    rpc<Record<string, unknown>>("dashboard_extra", { p_password: b.password, p_days: days }),
    gscQuick,
    rpc<unknown[]>("dashboard_partners", { p_password: b.password }),
    rpc<unknown[]>("dashboard_contacts", { p_password: b.password }),
    rpc<unknown[]>("dashboard_priority", { p_password: b.password, p_today: new Date().toISOString().slice(0, 10) }),
    rpc<unknown[]>("dashboard_photos", { p_password: b.password, p_today: new Date().toISOString().slice(0, 10) }),
    rpc<Record<string, unknown>>("dashboard_tables", { p_password: b.password, p_event: null, p_open: null }),
    rpc<unknown[]>("dashboard_referrals", { p_password: b.password }),
    rpc<Record<string, unknown>>("dashboard_table_plan", { p_password: b.password, p_today: new Date().toISOString().slice(0, 10) }),
    rpc<string>("site_first_event", {}).catch(() => null),
  ]);
  if (!data || data.error) return NextResponse.json({ error: "wrong password" }, { status: 401 });
  return NextResponse.json({ ...data, since: first, extra: extra ?? {}, google, partners: Array.isArray(partners) ? partners : [], contacts: Array.isArray(contacts) ? contacts : [], priority: Array.isArray(priority) ? priority : [], photos: Array.isArray(photos) ? photos : [], tables: tables && !("error" in tables) ? tables : {}, referrals: Array.isArray(referrals) ? referrals : [], plan: plan && typeof plan === "object" ? plan : {} }, { headers: { "Cache-Control": "no-store" } });
}
