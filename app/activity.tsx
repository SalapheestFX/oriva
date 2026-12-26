"use client";
import { useEffect, useState } from "react";
import { formatEther } from "ethers";
import { ArrowUpRight, ArrowDownLeft, Pickaxe, CalendarCheck, Gift } from "lucide-react";

type Row = { Icon: typeof Gift; title: string; sub: string; amount: string; plus: boolean; date?: string; link?: string };
type Tx = { hash: string; value: string; timestamp: string; status: string; from: { hash: string }; to: { hash: string } | null };
type Props = { live: boolean; address: string; balance: string; history?: string[] };

const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const day = (t: string | number) => new Date(t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function orRow(entry: string): Row {
  const [text, time] = entry.split("|");
  const n = text.match(/\d+/)?.[0] ?? "0";
  const who = text.match(/@\w+/)?.[0] ?? "";
  const date = time ? day(Number(time)) : undefined;
  const base = { date, amount: `${n} OR`, plus: true };
  if (text.startsWith("Sent")) return { ...base, Icon: ArrowUpRight, title: "Sent", sub: `To ${who}`, plus: false };
  if (text.startsWith("Received")) return { ...base, Icon: ArrowDownLeft, title: "Received", sub: `From ${who}` };
  if (text.startsWith("Referral")) return { ...base, Icon: Gift, title: "Referral bonus", sub: who };
  if (text.startsWith("Mined")) return { ...base, Icon: Pickaxe, title: "Mining reward", sub: "Oriva" };
  return { ...base, Icon: CalendarCheck, title: "Daily check-in", sub: "Oriva" };
}

export default function Activity({ live, address, balance, history = [] }: Props) {
  const [txs, setTxs] = useState<Tx[] | null>(null);

  useEffect(() => {
    if (!live) return;
    fetch(`https://eth-sepolia.blockscout.com/api/v2/addresses/${address}/transactions`)
      .then((r) => r.json())
      .then((d) => setTxs(d.items ?? []))
      .catch(() => setTxs([]));
  }, [live, address, balance]);

  const rows: Row[] = !live ? history.map(orRow) : (txs ?? []).slice(0, 20).map((t) => {
    const sent = t.from.hash.toLowerCase() === address.toLowerCase();
    const other = sent ? t.to?.hash : t.from.hash;
    return {
      Icon: sent ? ArrowUpRight : ArrowDownLeft,
      title: t.status === "error" ? "Failed" : sent ? "Sent" : "Received",
      sub: other ? `${sent ? "To" : "From"} ${short(other)}` : "Contract",
      amount: `${Number(formatEther(t.value)).toFixed(4)} ETH`,
      plus: !sent,
      date: t.timestamp ? day(t.timestamp) : "Pending",
      link: `https://eth-sepolia.blockscout.com/tx/${t.hash}`,
    };
  });

  return (
    <section className="card feed">
      <h2>Activity</h2>
      {live && !txs ? <p>Loading…</p> : !rows.length && <p>No transactions yet.</p>}
      {rows.map(({ Icon, title, sub, amount, plus, date, link }, i) => (
        <a className="item" key={i} href={link} target="_blank" rel="noreferrer">
          <span className="badge"><Icon size={17} /></span>
          <span><b>{title}</b><small>{sub}</small></span>
          <span className="right"><b className={plus ? "plus" : ""}>{plus ? "+" : "−"}{amount}</b><small>{date}</small></span>
        </a>
      ))}
    </section>
  );
}
