"use client";
import { useState } from "react";
import { HDNodeWallet, Wallet } from "ethers";

export default function Profile({ address, name }: { address: string; name?: string }) {
  const [password, setPassword] = useState("");
  const [phrase, setPhrase] = useState("");
  const [note, setNote] = useState("");

  async function reveal() {
    setNote("Please wait…");
    try {
      const w = await Wallet.fromEncryptedJson(localStorage.getItem("oriva-wallet")!, password);
      setPhrase((w as HDNodeWallet).mnemonic!.phrase);
      setPassword("");
      setNote("");
    } catch {
      setNote("Wrong password.");
    }
  }

  return (
    <>
      <section className="card">
        <img src="/oriva-logo.svg" alt="OR" width={56} height={56} style={{ margin: "auto" }} />
        <h2>{name ? `@${name}` : "No username yet"}</h2>
        <p className="address">{address}</p>
        <button onClick={() => { navigator.clipboard.writeText(address); setNote("Address copied."); }}>Copy address</button>
      </section>
      <section className="card">
        <p>Recovery phrase</p>
        {phrase ? (
          <>
            <p><b>{phrase}</b></p>
            <button onClick={() => setPhrase("")}>Hide</button>
          </>
        ) : (
          <>
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button onClick={reveal}>Show phrase</button>
          </>
        )}
        <p>Never share these words with anyone.</p>
      </section>
      <p>{note}</p>
      <button className="primary" onClick={() => location.reload()}>Lock wallet</button>
    </>
  );
}
