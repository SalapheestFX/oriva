"use client";
import { useState } from "react";
import { HDNodeWallet, Wallet } from "ethers";
import { Copy, KeyRound, Gift, Info, FileText, Shield, Lock, ChevronRight, Camera } from "lucide-react";
import Avatar from "./avatar";
import Settings from "./settings";
import type { User } from "./oriva";

export default function Profile({ address, user }: { address: string; user: (User & { refs?: number }) | null }) {
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [phrase, setPhrase] = useState("");
  const [note, setNote] = useState("");

  const copy = async (text: string, done: string) => { await navigator.clipboard.writeText(text); setNote(done); };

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
      <section className="card hero">
        <div className="photo-wrap">
          <Avatar address={address} size={96} upload />
          <span className="cam"><Camera size={14} /></span>
        </div>
        <h2>{user ? `@${user.name}` : "No username yet"}</h2>
        <button className="pill" onClick={() => copy(address, "Address copied.")}>{address.slice(0, 6)}…{address.slice(-4)} <Copy size={13} /></button>
        <div className="stats">
          <div><b>{user?.points ?? 0}</b><small>OR balance</small></div>
          <div><b>{user?.refs ?? 0}</b><small>Friends invited</small></div>
        </div>
      </section>

      <section className="card menu">
        <Settings />
        {user && (
          <button onClick={() => copy(`${location.origin}/?ref=${user.name}`, "Invite link copied.")}><Gift size={18} />Invite friends<ChevronRight size={16} /></button>
        )}
        <button onClick={() => { setAsking(!asking); setPhrase(""); setPassword(""); setNote(""); }}><KeyRound size={18} />Recovery phrase<ChevronRight size={16} /></button>
        {asking && (
          <div className="reveal">
            {phrase ? <p><b>{phrase}</b></p> : (
              <>
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button className="primary" onClick={reveal}>Show phrase</button>
              </>
            )}
            <small>Never share these words with anyone.</small>
          </div>
        )}
        <a href="/about"><Info size={18} />About<ChevronRight size={16} /></a>
        <a href="/terms"><FileText size={18} />Terms and risks<ChevronRight size={16} /></a>
        <a href="/privacy"><Shield size={18} />Privacy<ChevronRight size={16} /></a>
      </section>

      {note && <p>{note}</p>}
      <button className="primary" onClick={() => location.reload()}><Lock size={15} /> Lock wallet</button>
    </>
  );
}
