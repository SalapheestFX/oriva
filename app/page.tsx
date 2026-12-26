"use client";
import Wallet from "./wallet";
import { useState } from "react";

const Logo = ({ size = 28, className = "" }) => (
  <img className={className} src="/oriva-logo.svg" alt="OR" width={size} height={size} />
);

const slides = [
  { title: "Send in seconds", text: "Move OR with a few taps." },
  { title: "Your keys, your wallet", text: "Only you control your OR." },
  { title: "Earn rewards", text: "Collect points in the Oriva app." },
];

export default function Home() {
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"create" | "import" | null>(null);
  if (mode) return <Wallet mode={mode} back={() => setMode(null)} />;
  return (
    <main className="screen">
      <h1><Logo size={24} />Oriva Wallet</h1>
      <div className="carousel" onScroll={(e) => {
        const el = e.currentTarget;
        setActive(Math.round(el.scrollLeft / el.clientWidth));
      }}>
        <div className="slide">
          <img className="photo" src="/send.png" alt="" />
          {[0, 1, 2].map((i) => <Logo key={i} className={`coin c${i}`} />)}
        </div>
        <div className="slide">
          <img className="photo" src="/secure.jpg" alt="" />
        </div>
        <div className="slide">
          <img className="photo" src="/reward.jpg" alt="" />
          {[0, 1, 2].map((i) => <Logo key={i} className={`pop p${i}`} />)}
          <img className="box" src="/giftbox.svg" alt="" />
        </div>
      </div>
      <section className="sheet">
        <h2>{slides[active].title}</h2>
        <p>{slides[active].text}</p>
        <div className="dots">
          {slides.map((s, i) => <span key={s.title} onClick={() => { const c = document.querySelector(".carousel")!; c.scrollTo({ left: i * c.clientWidth, behavior: "smooth" }); }} className={i === active ? "on" : ""} />)}
        </div>
        <button className="primary" onClick={() => setMode("create")}>Create a new wallet</button>
        <button onClick={() => setMode("import")}>I already have a wallet</button>
      </section>
    </main>
  );
}
