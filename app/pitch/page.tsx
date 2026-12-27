import type { Metadata } from "next";
import { Wallet, AtSign, Gift, Globe } from "lucide-react";
import s from "./pitch.module.css";
import Preview from "./preview";

export const metadata: Metadata = { title: "Oriva: crypto made simple", description: "A mobile-first crypto wallet built in Nigeria." };

const features = [
  { Icon: Wallet, title: "Your own wallet", text: "Standard recovery phrase that works in other wallets." },
  { Icon: AtSign, title: "Send by username", text: "See a name and photo before you confirm OR." },
  { Icon: Gift, title: "Earn OR points", text: "Daily mining, check-in and referrals." },
  { Icon: Globe, title: "Multiple networks", text: "View BNB Chain, Ethereum and Sepolia." },
];

const roadmap = [
  ["Live", "Early-preview wallet, OR points and usernames"],
  ["Next", "Security review and user feedback"],
  ["Later", "Real-money sending and Oriva blockchain"],
  ["Exploring", "Naira cash-out with a licensed partner"],
];

export default function Pitch() {
  return (
    <main className={s.page}>
      <nav className={s.bar}>
        <span><img src="/oriva-logo.svg" alt="" width={28} height={28} />Oriva</span>
        <a href="/">Open app</a>
      </nav>
      <header className={s.hero}>
        <small className={s.eyebrow}>Early preview · Built in Nigeria</small>
        <h1>A simpler way to use crypto.</h1>
        <p className={s.lead}>A mobile-first wallet designed for clarity. Send OR to a username and confirm who you are paying before it leaves.</p>
        <a className={s.button} href="/">Try the preview</a>
        <Preview />
      </header>
      <h2>What you can do</h2>
      <div className={s.grid}>
        {features.map(({ Icon, title, text }) => (
          <article key={title}><Icon size={22} /><b>{title}</b><p>{text}</p></article>
        ))}
      </div>
      <h2>Roadmap</h2>
      <ol className={s.road}>
        {roadmap.map(([tag, text]) => <li key={tag}><b>{tag}</b><span>{text}</span></li>)}
      </ol>
      <section className={s.join}>
        <h2>Build with us</h2>
        <p>We are looking for early testers, security reviewers and licensed off-ramp partners.</p>
        <a className={s.button} href="mailto:salapheest@gmail.com">Contact us</a>
      </section>
      <small className={s.fine}>OR points have no monetary value. Do not store real funds in this preview. This is not an investment offer.</small>
    </main>
  );
}
