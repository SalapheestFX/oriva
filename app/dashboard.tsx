"use client";
import { useEffect, useState } from "react";
import { HDNodeWallet, Wallet, JsonRpcProvider, formatEther, parseEther, isAddress } from "ethers";
import { ArrowUp, ArrowDown, RefreshCw, Wallet as WalletIcon, Pickaxe } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import Activity from "./activity";
import { Clock } from "lucide-react";
import Mine from "./mine";
import Tasks from "./tasks";
import Token from "./token";
import MainHistory from "./mainhistory";
import Mainnet from "./mainnet";
import { Lock } from "lucide-react";
import Tokens, { TOKENS, ERC20 } from "./tokens";
import { Contract, parseUnits } from "ethers";
import Avatar from "./avatar";
import Toast from "./toast";
import Scan from "./scan";
import Review from "./review";
import Profile from "./profile";
import { UserRound } from "lucide-react";
import { call, request, User } from "./oriva";

const provider = new JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");

export default function Dashboard({ wallet }: { wallet: Wallet | HDNodeWallet }) {
  const [tab, setTab] = useState<"wallet" | "activity" | "mine" | "profile">("wallet");
  const [net, setNet] = useState<"sepolia" | "oriva" | "bsc" | "eth">("sepolia");
  const [balance, setBalance] = useState("…");
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [panel, setPanel] = useState<"send" | "receive" | null>(null);
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);
  const [spinning, setSpinning] = useState(false);
  async function reload() {
    setSpinning(true);
    try {
      const [value] = await Promise.all([provider.getBalance(wallet.address), call(wallet, "me").then(setUser), new Promise((r) => setTimeout(r, 700))]);
      setBalance(Number(formatEther(value)).toFixed(4));
      setTick((t) => t + 1);
      setNote("Balances updated.");
    } catch {
      setNote("Could not refresh. Try again.");
    }
    setSpinning(false);
  }
  const [asset, setAsset] = useState("ETH");
  const [ask, setAsk] = useState("");
  const review = `${net}|${to}|${amount}`;
  useEffect(() => {
    let t = setTimeout(() => location.reload(), 300000);
    const reset = () => { clearTimeout(t); t = setTimeout(() => location.reload(), 300000); };
    const events = ["pointerdown", "keydown"];
    events.forEach((e) => window.addEventListener(e, reset));
    return () => { clearTimeout(t); events.forEach((e) => window.removeEventListener(e, reset)); };
  }, []);
  const live = net === "sepolia";
  const isMain = net === "bsc" || net === "eth";
  const points = (user?.points ?? 0).toFixed(2);
  useEffect(() => {
    const push = () => {
      const image = localStorage.getItem(`oriva-avatar-${wallet.address}`);
      if (image && user) request(wallet, "avatar", { image }).catch((e) => setNote(e.message));
    };
    push();
    window.addEventListener("avatar", push);
    return () => window.removeEventListener("avatar", push);
  }, [user?.name]);

  async function oriva(action: string, extra?: object) {
    try {
      setUser(await call(wallet, action, extra));
      setNote(action === "send" ? "Sent successfully." : "");
    } catch (e) {
      setNote((e as Error).message);
    }
  }

  async function refresh() {
    oriva("me");
    try {
      setBalance(Number(formatEther(await provider.getBalance(wallet.address))).toFixed(4));
    } catch {
      setNote("Network error. Try refresh.");
    }
  }
  useEffect(() => { refresh(); }, []);
  useEffect(() => { const r = new URLSearchParams(location.search).get("ref"); if (r) localStorage.setItem("oriva-ref", r); }, []);

  async function send() {
    setBusy(true);
    setNote("Sending…");
    if (!live) {
      await oriva("send", { to: to.trim().replace("@", "").toLowerCase(), amount: Number(amount) });
    } else if (!isAddress(to) || !(Number(amount) > 0)) {
      setNote("Check the address and amount.");
    } else {
      try {
        const signer = wallet.connect(provider);
        const t = TOKENS.find((x) => x.symbol === asset);
        const tx = t ? await new Contract(t.address, ERC20, signer).getFunction("transfer")(to, parseUnits(amount, t.decimals)) : await signer.sendTransaction({ to, value: parseEther(amount) });
        await tx.wait();
        await refresh();
        setNote("Sent successfully.");
      } catch {
        setNote("Failed. Check your balance and network fee.");
      }
    }
    setBusy(false);
  }

  const receive = live ? wallet.address : user ? `@${user.name}` : "";

  return (
    <main className="dash">
      <header>
        <button className="me" aria-label="Open profile" onClick={() => setTab("profile")}><Avatar address={wallet.address} size={34} /></button>
        <select className="net" value={net} onChange={(e) => { setNet(e.target.value as "sepolia" | "oriva" | "bsc" | "eth"); setPanel(null); setTo(""); setAmount(""); setNote(""); }}>
          <option value="bsc">BNB Chain</option>
          <option value="eth">Ethereum</option>
          <option value="sepolia">Sepolia</option>
          <option value="oriva">Oriva</option>
        </select>
        <button className="lockbtn" aria-label="Lock wallet" title="Lock wallet" onClick={() => location.reload()}><Lock size={17} /></button>
      </header>

      {!user && (tab !== "wallet" || (!live && !isMain)) && (
        <section className="card">
          <p>Choose your Oriva username</p>
          <input placeholder="username" value={name} onChange={(e) => setName(e.target.value.toLowerCase())} />
          <button className="primary" onClick={() => oriva("register", { name, ref: localStorage.getItem("oriva-ref") })}>Save username</button>
        </section>
      )}

      {isMain && tab === "wallet" ? <Mainnet key={net} net={net} address={wallet.address} /> : isMain && tab === "activity" ? <MainHistory key={net} net={net} address={wallet.address} /> : tab === "activity" ? <Activity live={live} address={wallet.address} balance={`${balance}-${tick}`} history={user?.history} /> : tab === "profile" ? <Profile address={wallet.address} user={user} /> : tab === "mine" ? (
        <>
          <section className="card"><p>Mined balance</p><h2>{points} OR</h2></section>
          {user && <Mine last={user.lastMine} onMine={() => oriva("mine")} />}
          {user && <Tasks name={user.name} checkIn={user.checkIn} onCheck={() => oriva("checkin")} />}
          <Toast text={note} onDone={() => setNote("")} />
        </>
      ) : (
        <>
          <section className="card">
            <p>{!live && user ? `@${user.name}` : `${wallet.address.slice(0, 6)}…${wallet.address.slice(-4)}`}</p>
            <h2>{live && balance === "…" ? <span className="spin" /> : live ? `${balance} ETH` : `${points} OR`}</h2>
          </section>
          <div className="row">
            <button disabled={!live && !user} onClick={() => setPanel("send")}><ArrowUp size={18} />Send</button>
            <button disabled={!live && !user} onClick={() => setPanel("receive")}><ArrowDown size={18} />Receive</button>
            <button disabled={spinning} onClick={reload}><RefreshCw size={18} className={spinning ? "spinning" : ""} />{spinning ? "Updating…" : "Refresh"}</button>
          </div>
          {panel === "send" && (
            <section className="card">
              {live && <select className="net" value={asset} onChange={(e) => setAsset(e.target.value)}>{["ETH", ...TOKENS.map((t) => t.symbol)].map((s) => <option key={s}>{s}</option>)}</select>}
              <input placeholder={live ? "Recipient address" : "Username or 0x address"} value={to} onChange={(e) => setTo(e.target.value)} />
              <Scan onResult={(v) => setTo(live ? v.match(/0x[a-fA-F0-9]{40}/)?.[0] ?? "" : v)} />
              <input placeholder={live ? `Amount (${asset})` : "Amount (OR)"} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <Review wallet={wallet} amount={amount} symbol={live ? asset : "OR"} to={to} busy={busy} onConfirm={send} />
            </section>
          )}
          {panel === "receive" && (
            <section className="card">
              <div className="qr"><QRCodeSVG value={receive} size={160} marginSize={2} /></div>
              <p className="address">{receive}</p>
              {!live && <button onClick={() => { navigator.clipboard.writeText(wallet.address); setNote("Address copied."); }}>Copy wallet address</button>}
              <button className="primary" onClick={() => { navigator.clipboard.writeText(receive); setNote("Copied."); }}>Copy</button>
            </section>
          )}
          <Toast text={note} onDone={() => setNote("")} />
          <section className="card">
            <p>Tokens</p>
            <Token key={net} live={live} balance={balance} mined={points} address={wallet.address} />
            {live && <Tokens address={wallet.address} refreshKey={`${balance}-${tick}`} />}
          </section>
        </>
      )}

      <nav className="nav">
        <button className={tab === "wallet" ? "on" : ""} onClick={() => setTab("wallet")}><WalletIcon size={20} />Wallet</button>
        <button className={tab === "activity" ? "on" : ""} onClick={() => setTab("activity")}><Clock size={20} />Activity</button>
        <button className={tab === "mine" ? "on" : ""} onClick={() => setTab("mine")}><Pickaxe size={20} />Mine</button>
        <button className={tab === "profile" ? "on" : ""} onClick={() => setTab("profile")}><UserRound size={20} />Profile</button>
      </nav>
    </main>
  );
}
