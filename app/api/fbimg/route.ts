import { NextRequest, NextResponse } from "next/server";

// Serves the group post images with CORS, so they can be attached to Facebook posts from the browser.
export async function GET(req: NextRequest) {
  const n = req.nextUrl.searchParams.get("n");
  if (n !== "welkom" && n !== "weekend") return new NextResponse("not found", { status: 404 });
  const r = await fetch(new URL(`/fb/${n}.jpg`, req.nextUrl.origin));
  if (!r.ok) return new NextResponse("not found", { status: 404 });
  return new NextResponse(await r.arrayBuffer(), { headers: { "Content-Type": "image/jpeg", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } });
}
