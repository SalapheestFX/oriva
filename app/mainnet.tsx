"use client";
import { useEffect, useState } from "react";
import { Contract, JsonRpcProvider, formatUnits } from "ethers";
import { QRCodeSVG } from "qrcode.react";
import { ArrowUp, ArrowDown, RefreshCw } from "lucide-react";
import Toast from "./toast";

const CHAINS = {
  bsc: { name: "BNB Smart Chain", coin: "BNB", title: "BNB", rpc: "https://bsc-rpc.publicnode.com", tokens: [
    { symbol: "USDT", name: "Tether", address: "0x55d398326f99059fF775485246999027B3197955", decimals: 18 },
    { symbol: "USDC", name: "USD Coin", address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", decimals: 18 },
  ] },
  eth: { name: "Ethereum", coin: "ETH", title: "Ether", rpc: "https://ethereum-rpc.publicnode.com", tokens: [
    { symbol: "USDT", name: "Tether", address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
    { symbol: "USDC", name: "USD Coin", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
  ] },
};

const logo = (s: string) => `https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/${s.toLowerCase()}.svg`;

export default function Mainnet({ net, address }: { net: "bsc" | "eth"; address: string }) {
  const chain = CHAINS[net];
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [receive, setReceive] = useState(false);
  const [open, setOpen] = useState("");
  const [note, setNote] = useState("");

  async function load(manual?: boolean) {
    setBusy(true);
    try {
      const provider = new JsonRpcProvider(chain.rpc);
      const coin = await provider.getBalance(address);
      const next: Record<string, string> = { [chain.coin]: Number(formatUnits(coin, 18)).toFixed(4) };
      await Promise.all(chain.tokens.map(async (t) => {
        const value = await new Contract(t.address, ["function balanceOf(address) view returns (uint256)"], provider).getFunction("balanceOf")(address);
        next[t.symbol] = Number(formatUnits(value, t.decimals)).toFixed(2);
      }));
      setBalances(next);
      if (manual) setNote("Balances updated.");
    } catch {
      setNote("Network error. Try refresh.");
    }
    setBusy(false);
  }
  useEffect(() => { load(); }, []);

  const copy = () => { navigator.clipboard.writeText(address); setNote("Address copied."); };
  const list = [{ symbol: chain.coin, name: chain.title }, ...chain.tokens];

  return (
    <>
      <section className="card">
        <p>{address.slice(0, 6)}…{address.slice(-4)}</p>
        <h2>{balances[chain.coin] ?? "…"} {chain.coin}</h2>
      </section>
      <div className="row">
        <button onClick={() => setNote("Sending real funds is not enabled yet.")}><ArrowUp size={18} />Send</button>
        <button onClick={() => setReceive(!receive)}><ArrowDown size={18} />Receive</button>
        <button disabled={busy} onClick={() => load(true)}><RefreshCw size={18} className={busy ? "spinning" : ""} />Refresh</button>
      </div>
      {receive && (
        <section className="card">
          <p><b>Send only {chain.name} assets here.</b></p>
          <div className="qr"><QRCodeSVG value={address} size={160} marginSize={2} /></div>
          <p className="address">{address}</p>
          <button className="primary" onClick={copy}>Copy address</button>
        </section>
      )}
      <section className="card">
        <p>Tokens</p>
        {list.map((t) => (
          <div key={t.symbol}>
            <button className="token" onClick={() => setOpen(open === t.symbol ? "" : t.symbol)}>
              <img src={logo(t.symbol)} alt="" width={32} height={32} />
              <span>{t.symbol}</span>
              <b>{balances[t.symbol] ?? "…"}</b>
            </button>
            {open === t.symbol && (
              <div className="info">
                <p><span>Name</span><b>{t.name}</b></p>
                <p><span>Network</span><b>{chain.name}</b></p>
                <p><span>Value</span><b>Real funds</b></p>
              </div>
            )}
          </div>
        ))}
      </section>
      <Toast text={note} onDone={() => setNote("")} />
    </>
  );
}
