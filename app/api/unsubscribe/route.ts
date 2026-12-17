import { rpc } from "@/lib/supa";

/** One-click unsubscribe from the mailing list (link in every newsletter mail). */
async function run(req: Request) {
  const u = new URL(req.url);
  const t = u.searchParams.get("t") || "";
  const ok = /^[0-9a-f-]{36}$/i.test(t) ? await rpc<boolean>("newsletter_unsubscribe", { p_token: t }).catch(() => false) : false;
  const nl = u.hostname.endsWith(".nl");
  const msg = ok ? (nl ? "Je bent uitgeschreven. Jammer dat je gaat, je bent altijd welkom aan tafel! ☕" : "You're unsubscribed. Sad to see you go, you're always welcome at our tables! ☕")
    : (nl ? "Deze link werkt niet (meer). Mail ons gerust via hello@womensmeetupsinamsterdam.com." : "This link doesn't work (anymore). Feel free to e-mail hello@womensmeetupsinamsterdam.com.");
  const html = `<!doctype html><html lang="${nl ? "nl" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Women's Meetups in Amsterdam</title></head>
<body style="margin:0;background:#F6EEE3;font-family:Arial,sans-serif;color:#3A1A1C;display:flex;min-height:100vh;align-items:center;justify-content:center">
<div style="background:#FCF8F1;border-radius:22px;padding:34px 28px;max-width:440px;margin:20px;text-align:center"><h1 style="color:#5A0F14;font-size:26px;margin:0 0 12px">Women's Meetups in Amsterdam</h1><p style="font-size:17px;line-height:1.5">${msg}</p>
<p><a href="/" style="color:#5A0F14;font-weight:700">${nl ? "Naar de website" : "Go to the website"}</a></p></div></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
export const GET = run;
export const POST = run;
