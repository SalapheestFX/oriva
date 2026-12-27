"use client";
import { useEffect, useState } from "react";

export default function Boot() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.getItem("oriva-theme") ?? "light";
    const paint = () => {
      let m = document.querySelector("meta[name=theme-color]");
      if (!m) { m = document.createElement("meta"); m.setAttribute("name", "theme-color"); document.head.appendChild(m); }
      m.setAttribute("content", document.documentElement.dataset.theme === "dark" ? "#041810" : "#0a6b4a");
    };
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const save = (e: Event) => { e.preventDefault(); (window as any).installer = e; setReady(true); };
    window.addEventListener("beforeinstallprompt", save);
    return () => window.removeEventListener("beforeinstallprompt", save);
  }, []);
  return ready ? <button className="install" onClick={() => { (window as any).installer.prompt(); setReady(false); }}>Install app</button> : null;
}
