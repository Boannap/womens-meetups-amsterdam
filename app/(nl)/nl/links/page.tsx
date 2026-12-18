import LinksPage from "@/components/LinksPage";
import { pageMeta } from "@/lib/meta";

export const revalidate = 3600;
export const metadata = pageMeta("nl", { en: "/links", nl: "/nl/links" }, "Links | Women's Meetups in Amsterdam", "Tickets, de match-quiz, onze WhatsApp- en Facebook-community, socials, acties en samenwerkingen op één plek.");

export default function Page() {
  return <LinksPage lang="nl" />;
}
