"use client";
import { useEffect, useState } from "react";
import { Contract, JsonRpcProvider, formatUnits } from "ethers";

export const TOKENS = [
  { symbol: "USDC", name: "USD Coin", decimals: 6, address: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238" },
  { symbol: "LINK", name: "Chainlink", decimals: 18, address: "0x779877A7B0D9E8603169DdbD7836e478b4624789" },
];
export const ERC20 = ["function balanceOf(address) view returns (uint256)", "function transfer(address,uint256) returns (bool)"];

const provider = new JsonRpcProvider("https://ethereum-sepolia-rpc.publicnode.com");

export default function Tokens({ address, refreshKey }: { address: string; refreshKey: string }) {
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [open, setOpen] = useState("");

  useEffect(() => {
    TOKENS.forEach(async (t) => {
      try {
        const value = await new Contract(t.address, ERC20, provider).getFunction("balanceOf")(address);
        setBalances((b) => ({ ...b, [t.symbol]: Number(formatUnits(value, t.decimals)).toFixed(2) }));
      } catch {
        setBalances((b) => ({ ...b, [t.symbol]: "—" }));
      }
    });
  }, [address, refreshKey]);

  return (
    <>
      {TOKENS.map((t) => (
        <div key={t.symbol}>
          <button className="token" onClick={() => setOpen(open === t.symbol ? "" : t.symbol)}>
            <img src={`https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/${t.symbol.toLowerCase()}.svg`} alt="" width={32} height={32} />
            <span>{t.symbol}</span>
            <b>{balances[t.symbol] ?? "…"}</b>
          </button>
          {open === t.symbol && (
            <div className="info">
              <p><span>Name</span><b>{t.name}</b></p>
              <p><span>Network</span><b>Sepolia</b></p>
              <p><span>Value</span><b>No real value</b></p>
              <a href={`https://eth-sepolia.blockscout.com/token/${t.address}`} target="_blank" rel="noreferrer">View on explorer</a>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
