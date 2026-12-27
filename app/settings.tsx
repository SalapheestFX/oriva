"use client";
import { useState } from "react";
import { Moon, ChevronRight } from "lucide-react";

export default function Settings() {
  const [dark, setDark] = useState(() => localStorage.getItem("oriva-theme") === "dark");

  function theme() {
    const next = dark ? "light" : "dark";
    localStorage.setItem("oriva-theme", next);
    document.documentElement.dataset.theme = next;
    setDark(!dark);
  }


  return (
    <>
      <button onClick={theme}><Moon size={18} />Dark mode: {dark ? "On" : "Off"}<ChevronRight size={16} /></button>
    </>
  );
}
