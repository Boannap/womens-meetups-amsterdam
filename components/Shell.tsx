import { Gluten, Caveat, Courier_Prime, DM_Sans } from "next/font/google";
import { headers } from "next/headers";
import SvgDefs from "./SvgDefs";
import Animations from "./Animations";
import Tracker from "./Tracker";
import PhotoGuard from "./PhotoGuard";
import "@/app/globals.css";

const gluten = Gluten({ subsets: ["latin"], variable: "--font-gluten", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });
const courier = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-courier", display: "swap" });
const dm = DM_Sans({ subsets: ["latin"], variable: "--font-dm", display: "swap" });

/** <html>/<body>, fonts and shared SVG drawings. */
export default async function Shell({ children }: { children: React.ReactNode }) {
  // proxy.ts marks Dutch pages with x-wma-lang: nl, so <html lang> matches the page for Google and screen readers.
  const lang = (await headers()).get("x-wma-lang") === "nl" ? "nl" : "en";
  return (
    <html lang={lang} className={`${gluten.variable} ${caveat.variable} ${courier.variable} ${dm.variable}`}>
      <body>
        <SvgDefs />
        {children}
        <Animations />
        <Tracker />
        <PhotoGuard />
      </body>
    </html>
  );
}
