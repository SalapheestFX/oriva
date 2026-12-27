"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";

type Tx = { hash: string; from: string; to: string; amount: string; time: number; failed: boolean };

export default function MainHistory({ net, address }: { net: "bsc" | "eth"; address: string }) {
  const [rows, setRows] = useState<Tx[] | null>(null);
  const [filter, setFilter] = useState("All");
  const [note, setNote] = useState("");

  useEffect(() => {
    fetch(`/api/history?net=${net}&address=${address}`)
      .then((r) => r.json())
      .then((d) => { setRows(d.rows ?? []); setNote(d.error ?? ""); })
      .catch(() => { setRows([]); setNote("Could not load history."); });
  }, [net, address]);

  const sent = (t: Tx) => t.from.toLowerCase() === address.toLowerCase();
  const list = (rows ?? []).filter((t) => filter === "All" || (filter === "Sent") === sent(t));
  const explorer = net === "bsc" ? "https://bscscan.com/tx/" : "https://etherscan.io/tx/";

  return (
    <section className="card feed">
      <h2>Activity</h2>
      <div className="filters">{["All", "Sent", "Received"].map((f) => <button key={f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>)}</div>
      {!rows ? <p>Loading…</p> : !list.length && <p>{note || "No transactions yet."}</p>}
      {list.map((t, i) => {
        const out = sent(t);
        const other = out ? t.to : t.from;
        const Icon = out ? ArrowUpRight : ArrowDownLeft;
        return (
          <a className="item" key={i} href={explorer + t.hash} target="_blank" rel="noreferrer">
            <span className="badge"><Icon size={17} /></span>
            <span><b>{t.failed ? "Failed" : out ? "Sent" : "Received"}</b><small>{other?.slice(0, 6)}…{other?.slice(-4)}</small></span>
            <span className="right"><b className={out ? "" : "plus"}>{out ? "−" : "+"}{t.amount}</b><small>{new Date(t.time).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></span>
          </a>
        );
      })}
    </section>
  );
}
