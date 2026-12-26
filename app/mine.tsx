"use client";
import { useEffect, useState } from "react";

export default function Mine({ last, onMine }: { last: number; onMine: () => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, last + 86400000 - now);

  return (
    <section className="card">
      <button className="orb" disabled={left > 0} onClick={onMine}>
        <img src="/oriva-logo.svg" alt="Mine" />
      </button>
      <p>{left > 0 ? `Next mine in ${new Date(left).toISOString().slice(11, 19)}` : "Tap to mine 10 OR"}</p>
    </section>
  );
}
