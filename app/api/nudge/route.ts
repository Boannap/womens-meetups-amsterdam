import { NextResponse } from "next/server";
import { sendPayNudges, sendLeadNudges, sendCodeReminders } from "@/lib/customerMail";

/** Called every 30 min (Supabase pg_cron): payment reminders ~1 hour after she stopped, only 8:00-21:00 Amsterdam (checked in the database). */
export async function GET() {
  const nudges = await sendPayNudges().catch((e) => { console.error("[nudge]", e); return -1; });
  const leads = await sendLeadNudges().catch((e) => { console.error("[lead]", e); return -1; });
  const codes = await sendCodeReminders().catch((e) => { console.error("[codes]", e); return -1; });
  return NextResponse.json({ nudges, leads, codes }, { headers: { "Cache-Control": "no-store" } });
}
