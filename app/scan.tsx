"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { ScanLine } from "lucide-react";

const Scanner = dynamic(() => import("@yudiel/react-qr-scanner").then((m) => m.Scanner), { ssr: false });

export default function Scan({ onResult }: { onResult: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}><ScanLine size={16} /> Scan QR</button>
      {open && createPortal(
        <div className="overlay">
          <div className="modal">
            <Scanner onScan={(codes) => { onResult(codes[0].rawValue); setOpen(false); }} />
            <button onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
