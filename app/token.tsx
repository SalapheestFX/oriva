"use client";
import { useState } from "react";

type Props = { live: boolean; balance: string; mined: string; address: string };

export default function Token({ live, balance, mined, address }: Props) {
  const [open, setOpen] = useState(false);
  const symbol = live ? "ETH" : "OR";
  const amount = live ? balance : mined;
  const info = live
    ? [["Name", "Sepolia Ether"], ["Network", "Sepolia testnet"], ["Chain ID", "11155111"], ["Decimals", "18"], ["Value", "Test coin, no real value"]]
    : [["Name", "Oriva"], ["Network", "Oriva (not live yet)"], ["Source", "Mining points"], ["Value", "Test balance, no real value"]];

  return (
    <>
      <button className="token" onClick={() => setOpen(!open)}>
        <img src={live ? "/eth.svg" : "/oriva-logo.svg"} alt="" width={32} height={32} />
        <span>{symbol}</span>
        <b>{amount}</b>
        <span>{open ? "▴" : "▾"}</span>
      </button>
      {open && (
        <div className="info">
          <h2>{amount} {symbol}</h2>
          {info.map(([label, value]) => (
            <p key={label}><span>{label}</span><b>{value}</b></p>
          ))}
          {live && (
            <a href={`https://eth-sepolia.blockscout.com/address/${address}`} target="_blank" rel="noreferrer">View on explorer</a>
          )}
        </div>
      )}
    </>
  );
}
