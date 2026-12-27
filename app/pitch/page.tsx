import type { Metadata } from "next";

export const metadata: Metadata = { title: "Oriva: the pitch", description: "A mobile-first crypto wallet built in Nigeria." };

const blocks = [
  { title: "The problem", points: ["Crypto wallets can feel confusing to new users.", "Long wallet addresses are easy to get wrong."] },
  { title: "The solution", points: ["A simple mobile-first wallet.", "Send OR points to a @username, and see their photo before confirming."] },
  { title: "Live today (early preview)", points: ["Create or import a standard wallet.", "ETH, USDC and LINK on Sepolia.", "BNB Chain and Ethereum balances and receiving.", "OR points: mining, daily check-in and referrals."] },
  { title: "Planned, not live yet", points: ["Security audit, then real-money sending.", "Oriva Layer 1 blockchain.", "Naira cash-out through a licensed partner (demo screen only today)."] },
  { title: "Looking for", points: ["Early testers.", "Licensed off-ramp partners.", "Developers to review our security."] },
];

export default function Pitch() {
  return (
    <main className="legal">
      <img src="/oriva-logo.svg" alt="Oriva" width={72} height={72} style={{ margin: "auto" }} />
      <h2 style={{ textAlign: "center" }}>Oriva Wallet</h2>
      <p style={{ textAlign: "center" }}>Crypto made simple, starting on your phone.</p>
      {blocks.map((b) => (
        <section className="card" key={b.title}>
          <h2>{b.title}</h2>
          {b.points.map((p) => <p key={p}>{p}</p>)}
        </section>
      ))}
      <a className="cta" href="/">Try the preview</a>
      <p>Contact: salapheest@gmail.com</p>
      <small>OR points have no monetary value. This is not an investment offer.</small>
    </main>
  );
}
