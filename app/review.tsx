"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { HDNodeWallet, Wallet } from "ethers";
import { request } from "./oriva";

type Props = { wallet: Wallet | HDNodeWallet; amount: string; symbol: string; to: string; busy: boolean; onConfirm: () => void };

export default function Review({ wallet, amount, symbol, to, busy, onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState("/oriva-logo.svg");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [label, setLabel] = useState("");
  const isOr = symbol === "OR";
  const name = to.trim().replace("@", "").toLowerCase();

  async function show() {
    setOpen(true);
    setPhoto("/oriva-logo.svg");
    setError("");
    setLabel("");
    setReady(!isOr);
    if (!isOr) return;
    try {
      const { found } = await request(wallet, "lookup", { name });
      if (found.avatar) setPhoto(found.avatar);
      setLabel(found.name);
      setReady(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <button className="primary" disabled={busy || !to || !amount} onClick={show}>{busy ? "Sending…" : "Review"}</button>
      {open && createPortal(
        <div className="overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <img className="avatar" src={photo} alt="" width={72} height={72} />
            <p>You are sending</p>
            <h2>{amount} {symbol}</h2>
            <p className="address">to <b>{isOr ? (label ? `@${label}` : name) : to}</b></p>
            {error && <p>{error}</p>}
            <button className="primary" disabled={!ready} onClick={() => { setOpen(false); onConfirm(); }}>{ready || error ? "Confirm send" : "Checking…"}</button>
            <button onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
