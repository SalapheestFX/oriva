"use client";
import { useState } from "react";

type Data = { total: number; mined: number; points: number; rows: { name: string; points: number; invited: number; idle: number; flag: boolean }[] };

export default function Admin() {
  const [password, setPassword] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [note, setNote] = useState("");
  const [query, setQuery] = useState("");

  async function load() {
    setNote("Loading…");
    const res = await fetch("/api/admin", { method: "POST", body: JSON.stringify({ password }) });
    const body = await res.json().catch(() => ({ error: "Server error." }));
    if (!res.ok) return setNote(body.error);
    setData(body);
    setNote("");
  }

  return (
    <main className="legal">
      <h2>Oriva Admin</h2>
      {!data ? (
        <>
          <input type="password" placeholder="Admin password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="primary" onClick={load}>Open</button>
        </>
      ) : (
        <>
          <section className="card"><p>Users: <b>{data.total}</b></p><p>Mined in last 24h: <b>{data.mined}</b></p><p>Total OR: <b>{data.points}</b></p></section>
          <input placeholder="Search username" value={query} onChange={(e) => setQuery(e.target.value.toLowerCase())} />
          <section className="card">
            {data.rows.filter((r) => r.name.includes(query)).slice(0, 100).map((r) => (
              <p key={r.name}><b>{r.flag ? "⚠️ " : ""}@{r.name}</b> · {r.points} OR · {r.invited} invited ({r.idle} idle)</p>
            ))}
          </section>
          <button onClick={load}>Refresh</button>
        </>
      )}
      <p>{note}</p>
    </main>
  );
}
