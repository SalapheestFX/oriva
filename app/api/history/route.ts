import { formatEther, isAddress } from "ethers";

const TOKENS: Record<string, string> = {
  "0x55d398326f99059ff775485246999027b3197955": "USDT",
  "0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d": "USDC",
  "0xdac17f958d2ee523a2206206994597c13d831ec7": "USDT",
  "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48": "USDC",
};

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const net = q.get("net");
  const address = q.get("address") ?? "";
  const key = process.env.ANKR_API_KEY;
  if ((net !== "bsc" && net !== "eth") || !isAddress(address)) return Response.json({ error: "Bad request." }, { status: 400 });
  if (!key) return Response.json({ error: "History key is missing." }, { status: 500 });

  const ask = async (method: string, params: object) => {
    const res = await fetch(`https://rpc.ankr.com/multichain/${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      next: { revalidate: 30 },
    });
    const data = await res.json();
    if (data.error) throw new Error("provider");
    return data.result;
  };

  try {
    const [native, erc] = await Promise.all([
      ask("ankr_getTransactionsByAddress", { blockchain: net, address, pageSize: 20, descOrder: true }),
      ask("ankr_getTokenTransfers", { blockchain: net, address: [address], pageSize: 20, descOrder: true }),
    ]);
    const coin = net === "bsc" ? "BNB" : "ETH";
    const rows = [
      ...(native.transactions ?? []).filter((t: any) => BigInt(t.value) > BigInt(0)).map((t: any) => ({
        hash: t.hash, from: t.from, to: t.to, amount: `${Number(formatEther(t.value)).toFixed(5)} ${coin}`,
        time: Number(t.timestamp) * 1000, failed: Number(t.status) === 0,
      })),
      ...(erc.transfers ?? []).filter((t: any) => TOKENS[t.contractAddress?.toLowerCase()]).map((t: any) => ({
        hash: t.transactionHash, from: t.fromAddress, to: t.toAddress,
        amount: `${Number(t.value).toFixed(2)} ${TOKENS[t.contractAddress.toLowerCase()]}`,
        time: Number(t.timestamp) * 1000, failed: false,
      })),
    ];
    return Response.json({ rows: rows.sort((a, b) => b.time - a.time) });
  } catch {
    return Response.json({ error: "Could not load history." }, { status: 502 });
  }
}
