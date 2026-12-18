import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CommunityJoin from "@/components/CommunityJoin";
import { pageMeta } from "@/lib/meta";
import { homePath, INSTAGRAM } from "@/lib/site";

const NL: boolean = false; 

export const metadata = pageMeta("en", { en: "/community", nl: "/nl/community" },
  NL ? "Join onze community | Women's Meetups in Amsterdam" : "Join our community | Women's Meetups in Amsterdam",
  NL ? "Join de WhatsApp- en Facebook-community van Women's Meetups in Amsterdam: als eerste nieuwe data, afspraakjes, housing en offerings." : "Join the WhatsApp and Facebook community of Women's Meetups in Amsterdam: new dates first, meetups, housing and offerings.");

export default function Page() {
  return (
    <div lang="en">
      <Header lang="en" alt={NL ? "/community" : "/nl/community"} />
      <main className="landing">
        <section className="sec">
          <div className="wrap ld-wrap comm-page">
            <p className="comm-kicker">{NL ? "Onze community" : "Our community"}</p>
            <h1 className="pt-h1">{NL ? "Join de meiden van Amsterdam ☕" : "Join the girls of Amsterdam ☕"}</h1>
            <p className="pt-intro">{NL
              ? "Een plek voor meiden die nieuwe vriendinnen willen maken in Amsterdam. Hoor als eerste over nieuwe tafels, spreek af voor koffie, vind een kamer in Housing en bied elkaar van alles aan in Offerings."
              : "A place for women who want to make new friends in Amsterdam. Hear about new tables first, plan a coffee, find a room in Housing and offer each other all kinds of things in Offerings."}</p>
            <CommunityJoin lang="en" big />
            <ul className="comm-list">
              <li>{NL ? "📣 Als eerste de nieuwe data" : "📣 New dates first"}</li>
              <li>{NL ? "☕ Coffee & Chats: afspreken en tips" : "☕ Coffee & Chats: meetups and tips"}</li>
              <li>{NL ? "🏡 Housing en 🛍️ Offerings" : "🏡 Housing and 🛍️ Offerings"}</li>
              <li>{NL ? "💼 Werk & netwerk" : "💼 Work & network"}</li>
            </ul>
            <div className="comm-more">
              <a className="btn btn-wine" href={`${homePath("en")}#join`}>{NL ? "Schuif aan bij de volgende tafel →" : "Join the next table →"}</a>
              <a className="btn btn-ghost" href={`https://www.instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener">Instagram</a>
            </div>
          </div>
        </section>
      </main>
      <Footer lang="en" />
    </div>
  );
}
