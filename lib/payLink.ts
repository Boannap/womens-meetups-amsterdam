import { createHmac } from "crypto";
/** Signed, personal "finish your payment" link: /pay/<signup id>?k=<signature>. Only works for that one sign-up. */
export const payKey = (id: string) => createHmac("sha256", process.env.PAYMENT_WEBHOOK_TOKEN ?? "x").update(`pay:${id}`).digest("hex").slice(0, 20);
export const payUrl = (id: string, lang: "nl" | "en") =>
  `${lang === "nl" ? "https://womensmeetupsinamsterdam.nl" : "https://womensmeetupsinamsterdam.com"}/pay/${id}?k=${payKey(id)}`;
