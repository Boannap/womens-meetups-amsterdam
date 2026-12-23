import NewsletterPage from "@/components/NewsletterPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("en", { en: "/newsletter", nl: "/nl/nieuwsbrief" }, "Newsletter | Women's Meetups in Amsterdam", "Sign up for Sunday Sips: new dates, Amsterdam tips and discounts from our collabs.");

export default function Page() {
  return <NewsletterPage lang="en" />;
}
