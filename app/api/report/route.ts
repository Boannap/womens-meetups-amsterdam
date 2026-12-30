import { NextResponse } from "next/server";
import { sendAgentReport } from "@/lib/customerMail";

/** Monday cron: the weekly report of the agents (Cijfers, Conversie) to hello@. Each overview only once; nothing waiting = no mail. Safe to call. */
export async function GET() {
  const report = await sendAgentReport().catch((e) => { console.error("[agent report]", e); return -1; });
  return NextResponse.json({ report }, { headers: { "Cache-Control": "no-store" } });
}
