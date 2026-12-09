import { NextResponse } from "next/server";
import { rpc } from "@/lib/supa";

// Is deze uitnodiging/kortingscode nog bruikbaar? Alleen de status, geen gegevens.
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code") || "";
  if (!/^[A-Z0-9-]{4,30}$/i.test(code)) return NextResponse.json({ state: "unknown" });
  const state = await rpc<string>("promo_state", { p_code: code }).catch(() => null);
  return NextResponse.json({ state: state || "unknown" });
}
