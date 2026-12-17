import { rpc } from "@/lib/supa";

/** Newsletter images stored in the database (newest Instagram photos, added by the weekly task). Public, cached long. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clean = id.replace(/\.(jpe?g|png|webp)$/i, "").replace(/[^a-z0-9-]/gi, "").slice(0, 60);
  const r = await rpc<string>("newsletter_image", { p_id: clean }).catch(() => null);
  if (!r || typeof r !== "string" || !r.includes(";")) return new Response("Not found", { status: 404 });
  const [mime, b64] = [r.slice(0, r.indexOf(";")), r.slice(r.indexOf(";") + 1)];
  return new Response(Buffer.from(b64, "base64"), { headers: { "Content-Type": /^image\/(jpeg|png|webp)$/.test(mime) ? mime : "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
}
