import type { Metadata } from "next";
import { headers } from "next/headers";
import ReviewForm from "@/components/ReviewForm";
import OpenReviewForm from "@/components/OpenReviewForm";
import { EVENTS } from "@/lib/site";

export const metadata: Metadata = { title: "Review | Women's Meetups in Amsterdam", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const host = ((await headers()).get("host") || "").toLowerCase();
  const lang = sp.l === "en" || (!sp.l && host.endsWith(".com")) ? "en" : "nl";
  // With a personal link from the review e-mail: the short "one sentence" form. Without: the open review form anyone can fill in.
  if (sp.r) {
    return (
      <div lang={lang} style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "40px 16px" }}>
        <ReviewForm lang={lang} token={sp.r} saved={sp.saved === "1"} />
      </div>
    );
  }
  const today = new Date().toISOString().slice(0, 10);
  const fmt = (id: string) => new Date(id + "T12:00:00").toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
  const events = EVENTS.filter((e) => e.id <= today).sort((a, b) => b.id.localeCompare(a.id)).map((e) => ({ id: e.id, label: fmt(e.id) }));
  return (
    <div lang={lang} style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "32px 16px", background: "var(--cream)" }}>
      <OpenReviewForm lang={lang} events={events} src={(sp.src || "").slice(0, 40)} />
    </div>
  );
}
