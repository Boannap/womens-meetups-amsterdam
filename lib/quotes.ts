/** Approved real reviews (/api/quotes), fetched once per page view and shared by the hero quote and the reviews section. */
export type PublicQuote = { id?: string; quote: string; first_name: string; rating: number | null; event_id?: string | null; photo?: string | null };
let cache: Promise<PublicQuote[]> | null = null;
export const loadQuotes = (): Promise<PublicQuote[]> =>
  (cache ??= fetch("/api/quotes", { cache: "no-store" }).then((r) => (r.ok ? r.json() : [])).then((d) => (Array.isArray(d) ? d : [])).catch(() => []));
