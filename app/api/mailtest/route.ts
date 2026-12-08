import { sendSpamTest } from "@/lib/customerMail";

export async function POST(req: Request) {
  const { to } = await req.json().catch(() => ({ to: "" }));
  const ok = await sendSpamTest(String(to || ""));
  return Response.json({ ok }, { status: ok ? 200 : 400 });
}
