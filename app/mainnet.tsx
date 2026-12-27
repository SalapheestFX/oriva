"use client";
import { useEffect, useState } from "react";
import { Contract, JsonRpcProvider, formatUnits } from "ethers";
import { QRCodeSVG } from "qrcode.react";

const CHAINS = {
  bsc: { name: "BNB Smart Chain", coin: "BNB", rpc: "https://bsc-rpc.publicnode.com", tokens: [
    ["USDT", "0x55d398326f99059fF775485246999027B3197955", 18],
    ["USDC", "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", 18],
  ] },
  eth: { name: "Ethereum", coin: "ETH", rpc: "https://ethereum-rpc.publicnode.com", tokens: [
    ["USDT", "0xdAC17F958D2ee523a2206206994597C13D831ec7", 6],
    ["USDC", "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", 6],
  ] },
} as const;

export default function Mainnet({ net, address }: { net: "bsc" | "eth"; address: string }) {
  const chain = CHAINS[net];
  const [rows, setRows] = useState<[string, string][] | null>(null);
  const [receive, setReceive] = useState(false);
  const [note, setNote] = useState("");

  async function load() {
    setRows(null);
    setNote("");
    try {
      const provider = new JsonRpcProvider(chain.rpc);
      const coin = await provider.getBalance(address);
      const tokens = await Promise.all(chain.tokens.map(async ([symbol, token, decimals]) => {
        const value = await new Contract(token, ["function balanceOf(address) view returns (uint256)"], provider).getFunction("balanceOf")(address);
        return [symbol, Number(formatUnits(value, decimals)).toFixed(2)] as [string, string];
      }));
      setRows([[chain.coin, Number(formatUnits(coin, 18)).toFixed(5)], ...tokens]);
    } catch {
      setRows([]);
      setNote("Network error. Try refresh.");
    }
  }
  useEffect(() => { load(); }, []);

  return (
    <>
      <section className="card">
        <p>{chain.name}: real funds</p>
        {rows ? rows.map(([s, v]) => <p className="token" key={s}><span>{s}</span><b>{v}</b></p>) : <span className="spin" />}
      </section>
      <button className="primary" onClick={() => setReceive(!receive)}>Receive</button>
      <button onClick={load}>Refresh</button>
      {receive && (
        <section className="card">
          <p><b>Send only {chain.name} assets here.</b></p>
          <div className="qr"><QRCodeSVG value={address} size={160} marginSize={2} /></div>
          <p className="address">{address}</p>
          <button onClick={() => { navigator.clipboard.writeText(address); setNote("Address copied."); }}>Copy address</button>
        </section>
      )}
      <p>{note}</p>
    </>
  );
}
