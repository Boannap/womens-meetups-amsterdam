import { sendPersonal } from "@/lib/customerMail";
import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";
import { gsc } from "@/lib/gsc";

/** Password-protected stats. The password is checked inside the database (bcrypt), never stored in the site. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { password?: string; days?: number; approve?: { id: string; approved: boolean }; photos?: { action: "list" | "delete"; id?: string }; tables?: { event: string; open: number }; agent?: { id: number; action: string; body?: string } };
  if (!b.password) return NextResponse.json({ error: "wrong password" }, { status: 401 });
  if (b.photos) {
    const r = await fetch(`${process.env.SUPABASE_URL}/functions/v1/meetup-photos`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: "https://womensmeetupsinamsterdam.com" },
      body: JSON.stringify({ password: b.password, action: b.photos.action, id: b.photos.id }),
    }).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    return NextResponse.json(d, { status: r?.status ?? 502, headers: { "Cache-Control": "no-store" } });
  }
  if (b.agent) {
    const ok = await rpc<boolean>("dashboard_agent_action", { p_password: b.password, p_id: b.agent.id, p_action: b.agent.action, p_body: b.agent.body ?? null });
    // A personal mail from the Mail-agent goes out right after Boanna's approval: claimed first, so a double click never sends twice.
    if (ok && b.agent.action === "goedkeuren") {
      const m = await rpc<{ mail_to: string; mail_name: string; mail_subject: string; mail_lang: string; body: string } | null>("dashboard_agent_mail_claim", { p_password: b.password, p_id: b.agent.id });
      if (m?.mail_to) {
        const sent = await sendPersonal(m).catch(() => false);
        await rpc("dashboard_agent_mail_done", { p_password: b.password, p_id: b.agent.id, p_ok: !!sent });
        return NextResponse.json({ ok: !!sent, sent: !!sent }, { headers: { "Cache-Control": "no-store" } });
      }
    }
    return NextResponse.json({ ok: !!ok }, { headers: { "Cache-Control": "no-store" } });
  }
  if (b.approve) {
    const ok = await rpc<boolean>("dashboard_approve", { p_password: b.password, p_review: b.approve.id, p_approved: b.approve.approved });
    return NextResponse.json({ ok: !!ok });
  }
  const days = Math.min(365, Math.max(1, Number(b.days) || 30));

  if (b.tables) await rpc("dashboard_tables", { p_password: b.password, p_event: b.tables.event, p_open: b.tables.open });
  // Everything at once instead of one after the other: much faster. Google Search Console may take at most 4 seconds.
  const gscQuick = Promise.race([gsc(days).catch(() => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
  const [data, extra, google, partners, contacts, priority, photos, tables, referrals, plan, first, mails, subs, news, mail2, resendList, agents] = await Promise.all([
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
    rpc<unknown[]>("dashboard_mails", { p_password: b.password }).catch(() => []),
    rpc<Record<string, unknown>>("dashboard_subscribers", { p_password: b.password }).catch(() => null),
    rpc<Record<string, unknown>>("dashboard_newsletter", { p_password: b.password }).catch(() => null),
    rpc<Record<string, unknown>>("dashboard_mails2", { p_password: b.password }).catch(() => null),
    // Delivery status of the latest mails straight from Resend (max 4 seconds, never blocks the dashboard).
    Promise.race([
      fetch("https://api.resend.com/emails?limit=100", { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      new Promise((r) => setTimeout(() => r(null), 4000)),
    ]),
    rpc<Record<string, unknown>>("dashboard_agents", { p_password: b.password }).catch(() => null),
  ]);
  if (!data || data.error) return NextResponse.json({ error: "wrong password" }, { status: 401 });
  return NextResponse.json({ ...data, since: first, extra: extra ?? {}, google, partners: Array.isArray(partners) ? partners : [], contacts: Array.isArray(contacts) ? contacts : [], mails: Array.isArray(mails) ? mails : [], subs: subs ?? null, news: news && !("error" in news) ? news : null, mail2: mail2 && !("error" in mail2) ? { ...mail2, delivery: deliveryOf(resendList) } : null, priority: Array.isArray(priority) ? priority : [], photos: Array.isArray(photos) ? photos : [], tables: tables && !("error" in tables) ? tables : {}, referrals: Array.isArray(referrals) ? referrals : [], plan: plan && typeof plan === "object" ? plan : {}, agents: agents && !("error" in agents) ? agents : null }, { headers: { "Cache-Control": "no-store" } });
}

/** Resend's list of recent mails, reduced to what the dashboard needs: id, to, subject, sent time and last status. */
function deliveryOf(list: unknown) {
  const rows = (list as { data?: { id?: string; to?: string[] | string; subject?: string; created_at?: string; last_event?: string }[] } | null)?.data;
  if (!Array.isArray(rows)) return null;
  return rows.map((e) => ({ id: e.id ?? "", to: (Array.isArray(e.to) ? e.to[0] : e.to ?? "").toLowerCase(), subject: e.subject ?? "", at: e.created_at ?? "", status: e.last_event ?? "" }));
}
