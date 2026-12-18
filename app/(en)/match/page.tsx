import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MatchQuiz from "@/components/MatchQuiz";

const NL: boolean = false;

export const metadata = { title: NL ? "Jouw tafel-match | Women's Meetups in Amsterdam" : "Your table match | Women's Meetups in Amsterdam", robots: { index: false, follow: false } };


export default function Page() {
  return (
    <div lang="en">
      <Header lang="en" alt={NL ? "/match" : "/nl/match"} />
      <main className="landing">
        <section className="sec">
          <div className="wrap ld-wrap">
            <h1 className="pt-h1">{NL ? "Zin in zondag? Vul je match in ☕" : "Excited for Sunday? Fill in your match ☕"}</h1>
            <p className="pt-intro">{NL
              ? "Zondag 20 december, 10:30 tot 12:30 bij NIO House, Leidsestraat 32-34. Vertel ons iets over jezelf en doe de korte quiz, dan delen we de tafels zo in dat je naast meiden zit die bij je passen."
              : "Sunday 20 December, 10:30 to 12:30 at NIO House, Leidsestraat 32-34. Tell us a bit about yourself and take the quick quiz, so we can seat you with girls who match your vibe."}</p>
            <MatchQuiz lang="en" event="2026-12-20" when={NL ? "zondag" : "on Sunday"} place="NIO House" />
          </div>
        </section>
      </main>
      <Footer lang="en" />
    </div>
  );
}
