"use client";
import { useEffect, useState } from "react";

export default function Boot() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.getItem("oriva-theme") ?? "light";
    const save = (e: Event) => { e.preventDefault(); (window as any).installer = e; setReady(true); };
    window.addEventListener("beforeinstallprompt", save);
    return () => window.removeEventListener("beforeinstallprompt", save);
  }, []);
  return ready ? <button className="install" onClick={() => { (window as any).installer.prompt(); setReady(false); }}>Install app</button> : null;
}
