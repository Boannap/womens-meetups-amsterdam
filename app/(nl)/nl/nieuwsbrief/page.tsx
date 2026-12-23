import NewsletterPage from "@/components/NewsletterPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("nl", { en: "/newsletter", nl: "/nl/nieuwsbrief" }, "Nieuwsbrief | Women's Meetups in Amsterdam", "Schrijf je in voor Sunday Sips: nieuwe data, tips in Amsterdam en kortingen van onze collabs.");

export default function Page() {
  return <NewsletterPage lang="nl" />;
}
