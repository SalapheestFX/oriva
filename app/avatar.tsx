"use client";
import { ChangeEvent, useEffect, useState } from "react";

export default function Avatar({ address, size, upload }: { address: string; size: number; upload?: boolean }) {
  const key = `oriva-avatar-${address}`;
  const [src, setSrc] = useState("/oriva-logo.svg");

  useEffect(() => {
    const load = () => setSrc(localStorage.getItem(key) ?? "/oriva-logo.svg");
    load();
    window.addEventListener("avatar", load);
    return () => window.removeEventListener("avatar", load);
  }, [key]);

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const img = await createImageBitmap(file);
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      canvas.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      localStorage.setItem(key, canvas.toDataURL("image/jpeg", 0.85));
      window.dispatchEvent(new Event("avatar"));
    } catch {
      alert("Could not use that picture. Try another.");
    }
  }

  const picture = <img className="avatar" src={src} alt="Profile" width={size} height={size} />;
  if (!upload) return picture;
  return (
    <label className="upload">
      {picture}
      <span>Change photo</span>
      <input type="file" accept="image/*" hidden onChange={pick} />
    </label>
  );
}
