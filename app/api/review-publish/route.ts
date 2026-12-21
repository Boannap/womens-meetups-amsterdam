import { rpc } from "@/lib/supa";
import { reviewKey } from "@/lib/reviewKey";

/**
 * Buttons in the review mail to Boanna. GET only shows a confirm page (mail scanners open links by themselves),
 * the actual change happens with the button on that page (POST).
 */
const UUID = /^[0-9a-f-]{36}$/i;
const page = (body: string) => new Response(`<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Review</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#F6EEE3;font-family:Arial,sans-serif;color:#5A0F14;padding:20px;box-sizing:border-box">
<div style="background:#FCF8F1;border:2px solid #5A0F14;border-radius:24px;padding:28px 24px;max-width:420px;width:100%;text-align:center">${body}
<p style="margin:22px 0 0"><a href="https://womensmeetupsinamsterdam.com/dashboard" style="color:#5A0F14">Naar je dashboard →</a></p></div></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });

function check(id: string, k: string) { return UUID.test(id) && k.length === 24 && k === reviewKey(id); }

export async function GET(req: Request) {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") || "", k = u.searchParams.get("k") || "", on = u.searchParams.get("on") === "1";
  if (!check(id, k)) return page(`<p>Deze link klopt niet.</p>`);
  return page(`<h1 style="font-size:22px;margin:0 0 16px">${on ? "Deze review op de website zetten?" : "Deze review van de website halen?"}</h1>
<form method="post"><input type="hidden" name="id" value="${id}"><input type="hidden" name="k" value="${k}"><input type="hidden" name="on" value="${on ? 1 : 0}">
<button style="background:${on ? "#5A0F14" : "#FCF8F1"};color:${on ? "#F9D9DF" : "#5A0F14"};border:2px solid #5A0F14;border-radius:999px;padding:13px 26px;font:bold 16px Arial,sans-serif;cursor:pointer">${on ? "Ja, zet op de website" : "Ja, niet op de website"}</button></form>`);
}

export async function POST(req: Request) {
  const f = await req.formData().catch(() => null);
  const id = String(f?.get("id") || ""), k = String(f?.get("k") || ""), on = String(f?.get("on")) === "1";
  if (!check(id, k)) return page(`<p>Deze link klopt niet.</p>`);
  const name = await rpc<string | null>("review_publish2", { p_token: process.env.PAYMENT_WEBHOOK_TOKEN ?? "", p_id: id, p_on: on }).catch(() => null);
  if (name === null) return page(`<p>Dat lukte niet, probeer het nog eens of gebruik je dashboard.</p>`);
  return page(on ? `<h1 style="font-size:22px;margin:0">Staat op de website ✓</h1><p>De review${name ? ` van ${name}` : ""} staat nu live bij de reviews.</p>
<p style="margin:18px 0 0"><a href="https://womensmeetupsinamsterdam.nl/#review-${id}" style="display:inline-block;background:#5A0F14;color:#F9D9DF;border-radius:999px;padding:13px 24px;font:bold 15px Arial,sans-serif;text-decoration:none">Bekijk hem live op de site →</a></p>`
    : `<h1 style="font-size:22px;margin:0">Niet op de website ✓</h1><p>Je kunt dit altijd nog veranderen in je dashboard.</p>`);
}
