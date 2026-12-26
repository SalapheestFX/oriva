import type { HDNodeWallet, Wallet } from "ethers";

export type User = { name: string; points: number; lastMine: number; history: string[]; checkIn?: number };

export async function call(wallet: Wallet | HDNodeWallet, action: string, extra: object = {}) {
  const message = JSON.stringify({ action, ...extra, time: Date.now() });
  const signature = await wallet.signMessage(message);
  const res = await fetch("/api/oriva", { method: "POST", body: JSON.stringify({ message, signature }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data.user as User | null;
}
