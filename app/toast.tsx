"use client";
import { useEffect } from "react";

export default function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [text]);
  return text ? <div className="toast" role="status">{text}</div> : null;
}
