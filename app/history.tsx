"use client";
import { useEffect, useState } from "react";
import { formatEther } from "ethers";

type Tx = { hash: string; value: string; from: { hash: string } };

export default function History({ address, refreshKey }: { address: string; refreshKey: string }) {
  const [txs, setTxs] = useState<Tx[]>([]);
  const [note, setNote] = useState("Loading…");

  useEffect(() => {
    fetch(`https://eth-sepolia.blockscout.com/api/v2/addresses/${address}/transactions`)
      .then((r) => r.json())
      .then((data) => {
        const items: Tx[] = data.items ?? [];
        setTxs(items.slice(0, 10));
        setNote(items.length ? "" : "No transactions yet.");
      })
      .catch(() => setNote("Could not load history."));
  }, [address, refreshKey]);

  return (
    <section className="card">
      <h2>Activity</h2>
      {note && <p>{note}</p>}
      {txs.map((t) => {
        const sent = t.from.hash.toLowerCase() === address.toLowerCase();
        return (
          <a className="tx" key={t.hash} href={`https://eth-sepolia.blockscout.com/tx/${t.hash}`} target="_blank" rel="noreferrer">
            <span>{sent ? "Sent" : "Received"}</span>
            <b>{sent ? "-" : "+"}{Number(formatEther(t.value)).toFixed(4)} ETH</b>
          </a>
        );
      })}
    </section>
  );
}
