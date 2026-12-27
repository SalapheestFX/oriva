"use client";
import { useState } from "react";
import { Wallet } from "ethers";
import { Moon, Fingerprint, ChevronRight } from "lucide-react";
import { bioOn, bioOff, bioReady } from "./bio";

export default function Settings() {
  const [dark, setDark] = useState(() => localStorage.getItem("oriva-theme") === "dark");
  const [on, setOn] = useState(bioReady);
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");

  function theme() {
    const next = dark ? "light" : "dark";
    localStorage.setItem("oriva-theme", next);
    document.documentElement.dataset.theme = next;
    setDark(!dark);
  }

  async function enable() {
    setNote("Please wait…");
    try { await Wallet.fromEncryptedJson(localStorage.getItem("oriva-wallet")!, password); }
    catch { return setNote("Wrong password."); }
    try { await bioOn(password); setOn(true); setAsking(false); setNote("Fingerprint is on."); }
    catch { setNote("This phone or browser could not set up fingerprint unlock."); }
    setPassword("");
  }

  return (
    <>
      <button onClick={theme}><Moon size={18} />Dark mode: {dark ? "On" : "Off"}<ChevronRight size={16} /></button>
      <button onClick={() => { if (on) { bioOff(); setOn(false); } else setAsking(!asking); }}><Fingerprint size={18} />Fingerprint unlock: {on ? "On" : "Off"}<ChevronRight size={16} /></button>
      {asking && !on && (
        <div className="reveal">
          <input type="password" placeholder="Wallet password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="primary" onClick={enable}>Turn on</button>
        </div>
      )}
      {note && <small>{note}</small>}
    </>
  );
}
