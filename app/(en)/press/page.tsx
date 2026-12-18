import PressPage, { PRESS } from "@/components/PressPage";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta("en", { en: "/press", nl: "/nl/in-het-nieuws" }, PRESS.en.meta_title, PRESS.en.meta_desc);

export default function Page() {
  return <PressPage lang="en" />;
}
