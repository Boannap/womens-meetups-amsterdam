import EmbedTickets from "@/components/EmbedTickets";

export const metadata = { title: "Women's Meetups in Amsterdam", robots: { index: false, follow: false } };

/** Ticket widget for other websites (in an iframe, via /embed.js). ?src=<partner> tags where bookings come from. */
export default async function Page({ searchParams }: { searchParams: Promise<{ src?: string }> }) {
  const src = ((await searchParams).src || "partner").replace(/[^a-z0-9-]/gi, "").slice(0, 40) || "partner";
  return <div lang="nl" className="emb-page"><EmbedTickets lang="nl" src={src} /></div>;
}
