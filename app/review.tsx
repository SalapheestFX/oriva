"use client";
import { useState } from "react";
import { createPortal } from "react-dom";

type Props = { amount: string; symbol: string; to: string; busy: boolean; onConfirm: () => void };

export default function Review({ amount, symbol, to, busy, onConfirm }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="primary" disabled={busy || !to || !amount} onClick={() => setOpen(true)}>
        {busy ? "Sending…" : "Review"}
      </button>
      {open && createPortal(
        <div className="overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <img src="/oriva-logo.svg" alt="OR" width={44} height={44} />
            <p>You are sending</p>
            <h2>{amount} {symbol}</h2>
            <p>to</p>
            <p className="address"><b>{to}</b></p>
            <button className="primary" onClick={() => { setOpen(false); onConfirm(); }}>Confirm send</button>
            <button onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
