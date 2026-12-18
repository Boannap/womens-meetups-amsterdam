import LinksPage from "@/components/LinksPage";
import { pageMeta } from "@/lib/meta";

export const revalidate = 3600;
export const metadata = pageMeta("en", { en: "/links", nl: "/nl/links" }, "Links | Women's Meetups in Amsterdam", "Tickets, the match quiz, our WhatsApp and Facebook community, socials, offers and collaborations in one place.");

export default function Page() {
  return <LinksPage lang="en" />;
}
