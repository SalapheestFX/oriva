"use client";
import { useState } from "react";

export default function Tasks({ name, checkIn = 0, onCheck }: { name: string; checkIn?: number; onCheck: () => void }) {
  const [copied, setCopied] = useState(false);
  const done = Date.now() - checkIn < 86400000;
  return (
    <>
      <section className="card">
        <p>Daily check-in: 2 OR</p>
        <button className="primary" disabled={done} onClick={onCheck}>{done ? "Done for today" : "Check in"}</button>
      </section>
      <section className="card">
        <p>Invite friends: 5 OR each, after their first mine</p>
        <button onClick={() => { navigator.clipboard.writeText(`${location.origin}/?ref=${name}`); setCopied(true); }}>
          {copied ? "Link copied" : "Copy invite link"}
        </button>
      </section>
    </>
  );
}
