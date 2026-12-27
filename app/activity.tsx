"use client";
import { useEffect, useState } from "react";
import { formatEther, formatUnits } from "ethers";
import { ArrowUpRight, ArrowDownLeft, Pickaxe, CalendarCheck, Gift } from "lucide-react";
import { TOKENS } from "./tokens";
import { createPortal } from "react-dom";

type Row = { Icon: typeof Gift; title: string; sub: string; amount: string; plus: boolean; time: number; link?: string };
type Props = { live: boolean; address: string; balance: string; history?: string[] };

const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const same = (a?: string, b?: string) => a?.toLowerCase() === b?.toLowerCase();
const day = (t: number) => new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function orRow(entry: string): Row {
  const [text, time] = entry.split("|");
  const n = text.match(/\d+/)?.[0] ?? "0";
  const who = text.match(/@\w+/)?.[0] ?? "";
  const base = { time: Number(time) || 0, amount: `${n} OR`, plus: true };
  if (text.startsWith("Sent")) return { ...base, Icon: ArrowUpRight, title: "Sent", sub: `To ${who}`, plus: false };
  if (text.startsWith("Received")) return { ...base, Icon: ArrowDownLeft, title: "Received", sub: `From ${who}` };
  if (text.startsWith("Referral")) return { ...base, Icon: Gift, title: "Referral bonus", sub: who };
  if (text.startsWith("Mined")) return { ...base, Icon: Pickaxe, title: "Mining reward", sub: "Oriva" };
  return { ...base, Icon: CalendarCheck, title: "Daily check-in", sub: "Oriva" };
}

function chainRow(address: string, t: any, amount: string, hash: string): Row {
  const sent = same(t.from.hash, address);
  const other = sent ? t.to?.hash : t.from.hash;
  return {
    Icon: sent ? ArrowUpRight : ArrowDownLeft,
    title: t.status === "error" ? "Failed" : sent ? "Sent" : "Received",
    sub: other ? `${sent ? "To" : "From"} ${short(other)}` : "Contract",
    amount, plus: !sent,
    time: t.timestamp ? Date.parse(t.timestamp) : Date.now(),
    link: `https://eth-sepolia.blockscout.com/tx/${hash}`,
  };
}

export default function Activity({ live, address, balance, history = [] }: Props) {
  const [chain, setChain] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [picked, setPicked] = useState<Row | null>(null);

  useEffect(() => {
    if (!live) return;
    const base = `https://eth-sepolia.blockscout.com/api/v2/addresses/${address}`;
    const load = (path: string) => fetch(base + path).then((r) => {
      if (!r.ok && r.status !== 404) throw new Error("failed");
      return r.json();
    });
    Promise.all([load("/transactions"), load("/token-transfers?type=ERC-20")])
      .then(([eth, erc]) => {
        const rows: Row[] = (eth.items ?? [])
          .filter((t: any) => t.value !== "0")
          .map((t: any) => chainRow(address, t, `${Number(formatEther(t.value)).toFixed(4)} ETH`, t.hash));
        for (const t of erc.items ?? []) {
          const token = TOKENS.find((x) => same(x.address, t.token.address_hash ?? t.token.address));
          if (!token) continue;
          const amount = `${Number(formatUnits(t.total.value, token.decimals)).toFixed(2)} ${token.symbol}`;
          rows.push(chainRow(address, t, amount, t.transaction_hash ?? t.tx_hash));
        }
        setError("");
        setChain(rows.sort((a, b) => b.time - a.time));
      })
      .catch(() => { setError("Could not load history."); setChain([]); });
  }, [live, address, balance]);

  const all = live ? (chain ?? []).slice(0, 50) : history.map(orRow);
  const tabs = live ? ["All", "Sent", "Received"] : ["All", "Sent", "Received", "Rewards"];
  const active = tabs.includes(filter) ? filter : "All";
  const rows = all.filter((r) => active === "All" || (active === "Rewards" ? !["Sent", "Received"].includes(r.title) : r.title === active));

  return (
    <section className="card feed">
      <h2>Activity</h2>
      <div className="filters">{tabs.map((f) => <button key={f} className={active === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>)}</div>
      {live && !chain ? <p>Loading…</p> : !rows.length && <p>{(live && error) || "No transactions yet."}</p>}
      {rows.map(({ Icon, title, sub, amount, plus, time }, i) => (
        <button className="item" key={i} onClick={() => setPicked(rows[i])}>
          <span className="badge"><Icon size={17} /></span>
          <span><b>{title}</b><small>{sub}</small></span>
          <span className="right"><b className={plus ? "plus" : ""}>{plus ? "+" : "−"}{amount}</b><small>{time ? day(time) : ""}</small></span>
        </button>
      ))}
      {picked && createPortal(
        <div className="overlay" onClick={() => setPicked(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <p>{picked.title}</p>
            <h2>{picked.plus ? "+" : "−"}{picked.amount}</h2>
            <p>{picked.sub}</p>
            <small>{picked.time ? day(picked.time) : "Date not recorded"}</small>
            {picked.link && <a className="view" href={picked.link} target="_blank" rel="noreferrer">View on explorer</a>}
            <button onClick={() => setPicked(null)}>Close</button>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
