import PressPage, { PRESS } from "@/components/PressPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("nl", { en: "/press", nl: "/nl/in-het-nieuws" }, PRESS.nl.meta_title, PRESS.nl.meta_desc);

export default function Page() {
  return <PressPage lang="nl" />;
}
