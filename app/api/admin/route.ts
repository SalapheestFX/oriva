import { Redis } from "@upstash/redis";

type User = { name: string; points: number; lastMine: number; ref?: string };

export async function POST(req: Request) {
  const redis = new Redis({
    url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN,
  });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const tries = await redis.incr(`admin:${ip}`);
  if (tries === 1) await redis.expire(`admin:${ip}`, 300);
  if (tries > 10) return Response.json({ error: "Too many tries. Wait 5 minutes." }, { status: 429 });

  const { password } = await req.json();
  const real = process.env.ADMIN_PASSWORD;
  if (!real || real.length < 12 || password !== real) return Response.json({ error: "Wrong password." }, { status: 401 });

  const keys: string[] = [];
  let cursor = "0";
  do {
    const [next, found] = await redis.scan(cursor, { match: "user:*", count: 200 });
    cursor = String(next);
    keys.push(...found);
  } while (cursor !== "0");

  const users: User[] = [];
  for (let i = 0; i < keys.length; i += 100) {
    users.push(...(await redis.mget<User[]>(...keys.slice(i, i + 100))));
  }

  const rows = users.map((u) => {
    const invited = users.filter((x) => x.ref === u.name);
    const idle = invited.filter((x) => x.points <= 10).length;
    return { name: u.name, points: u.points, invited: invited.length, idle, lastMine: u.lastMine, flag: invited.length >= 5 && idle / invited.length >= 0.8 };
  });

  return Response.json({
    total: users.length,
    mined: users.filter((u) => Date.now() - u.lastMine < 86400000).length,
    points: users.reduce((sum, u) => sum + u.points, 0),
    rows: rows.sort((a, b) => Number(b.flag) - Number(a.flag) || b.points - a.points),
  });
}
