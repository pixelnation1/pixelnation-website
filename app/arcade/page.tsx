import Link from "next/link";
import Board from "./Board";
import s from "./arcade.module.css";

const title = "Card Arcade | PixelNation";
const description = "Play Pixel Pairs for free. Flip twelve cards, match six pixel icons and beat your best score. No login needed.";
const url = "https://www.pixelnation.co/arcade";
export const metadata = {
  title: {absolute: title}, description, alternates: {canonical: url},
  openGraph: {title, description, url, type: "website"},
  twitter: {card:"summary", title, description}
};

export default function Arcade() {
  return <section className={s.arcade} aria-labelledby="arcade-title">
    <nav><Link href="/collector-hub">← Collector Hub</Link><Link href="/tcg">Trading cards →</Link></nav>
    <header className={s.hero}>
      <div><p className={s.tag}>PixelNation • Free play</p>
        <h1 id="arcade-title">Card <span>Arcade</span></h1>
        <p>Quick games between rounds. No sign-in required.</p>
      </div>
      <div className={s.deck} aria-hidden="true"><i/><i/><i>✦</i></div>
    </header>
    <Board/>
    <aside className={s.next}>
      <p className={s.tag}>Coming next</p>
      <h2>Card Detective</h2>
      <p>Ask yes-or-no questions to track down a mystery card.</p>
    </aside>
  </section>;
}
