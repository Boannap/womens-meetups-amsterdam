import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";

/** Running A/B tests and winners per text slot (texts only, no visitor data). Cached briefly so it stays fast. */
export const revalidate = 60;
export async function GET() {
  const data = await Promise.race([rpc<Record<string, unknown>>("ab_active", {}), new Promise<null>((r) => setTimeout(() => r(null), 1500))]).catch(() => null);
  return NextResponse.json(data ?? {}, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
