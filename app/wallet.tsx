"use client";
import { useState } from "react";
import { HDNodeWallet, Wallet as Ethers } from "ethers";
import { getAddress } from "ethers";
import Avatar from "./avatar";
import { bioReady, bioUnlock } from "./bio";
import Dashboard from "./dashboard";

const KEY = "oriva-wallet";
type Props = { mode: "create" | "import"; back: () => void };

export default function Wallet({ mode, back }: Props) {
  const [saved] = useState(() => localStorage.getItem(KEY));
  const [password, setPassword] = useState("");
  const [phrase, setPhrase] = useState("");
  const [backup, setBackup] = useState("");
  const [account, setAccount] = useState<HDNodeWallet | Ethers | null>(null);
  const [note, setNote] = useState("");

  async function submit(pass?: string) {
    if (!saved && password.length < 8) return setNote("Use at least 8 characters.");
    setNote("Please wait…");
    try {
      if (saved) {
        const w = await Ethers.fromEncryptedJson(saved, pass ?? password);
        setAccount(w);
      } else {
        const w = mode === "create" ? Ethers.createRandom() : HDNodeWallet.fromPhrase(phrase.trim());
        localStorage.setItem(KEY, await w.encrypt(password));
        if (mode === "create") setBackup(w.mnemonic!.phrase);
        setAccount(w);
      }
      setNote("");
    } catch {
      setNote(saved ? "Wrong password." : "Check your recovery phrase.");
    }
  }

  if (backup) return (
    <main className="page">
      <h2>Write down your phrase</h2>
      <p>Anyone with these words can take your funds.</p>
      <div className="card">{backup}</div>
      <button className="primary" onClick={() => setBackup("")}>I wrote it down</button>
    </main>
  );

  if (account) return <Dashboard wallet={account} />;

  return (
    <main className="page">
      {saved && <div className="unlock"><Avatar address={getAddress("0x" + JSON.parse(saved).address)} size={88} /></div>}
      <h2>{saved ? "Unlock your wallet" : mode === "create" ? "Create a password" : "Import wallet"}</h2>
      {!saved && mode === "import" && (
        <textarea rows={3} placeholder="Recovery phrase" value={phrase} onChange={(e) => setPhrase(e.target.value)} />
      )}
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="primary" onClick={() => submit()}>Continue</button>
      <button onClick={back}>Back</button>
      {saved && bioReady() && <button onClick={async () => { try { await submit(await bioUnlock()); } catch { setNote("Fingerprint failed. Use your password."); } }}>Unlock with fingerprint</button>}
      {saved && <button onClick={() => { if (confirm("Remove this wallet from this phone? Without your recovery phrase you will lose access.")) { localStorage.removeItem(KEY); location.reload(); } }}>Forgot password</button>}
      <p>{note}</p>
    </main>
  );
}
