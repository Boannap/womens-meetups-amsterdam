import { createHmac } from "crypto";
/** Signed key for the one-tap "publish / hide" buttons in the review mail to Boanna. */
export const reviewKey = (id: string) => createHmac("sha256", process.env.PAYMENT_WEBHOOK_TOKEN ?? "").update(`review-publish:${id}`).digest("hex").slice(0, 24);
