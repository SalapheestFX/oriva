import { Redis } from "@upstash/redis";
import { verifyMessage } from "ethers";

type User = { name: string; points: number; lastMine: number; lastTime: number; history: string[]; ref?: string; checkIn?: number };
const fail = (error: string) => Response.json({ error }, { status: 400 });

export async function POST(req: Request) {
  const redis = new Redis({
    url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN,
  });
  let locked = false;
  try {
    const { message, signature } = await req.json();
    const address = verifyMessage(message, signature);
    const { action, name, to, amount, time, ref } = JSON.parse(message);
    if (!(Math.abs(Date.now() - time) < 60000)) return fail("Request expired. Check your phone time.");
    if (action !== "me") {
      locked = (await redis.set("oriva-lock", 1, { nx: true, ex: 10 })) === "OK";
      if (!locked) return fail("Server busy. Try again.");
    }
    const db = (await redis.get<Record<string, User>>("oriva-db")) ?? {};
    const me = db[address];
    if (action === "me") return Response.json({ user: me ?? null });
    if (me && time <= me.lastTime) return fail("Duplicate request.");

    if (action === "register") {
      if (me) return fail("You already have a username.");
      if (!/^[a-z0-9_]{3,20}$/.test(name)) return fail("Use 3-20 letters, numbers or _.");
      if (Object.values(db).some((u) => u.name === name)) return fail("Username taken.");
      db[address] = { name, points: 0, lastMine: 0, lastTime: time, history: [], ref: Object.values(db).find((u) => u.name === ref)?.name };
    } else {
      if (!me) return fail("Choose a username first.");
      me.lastTime = time;
      if (action === "mine") {
        if (Date.now() - me.lastMine < 86400000) return fail("Come back later.");
        const boss = me.lastMine === 0 && Object.values(db).find((u) => u.name === me.ref);
        if (boss) { boss.points += 5; boss.history.unshift(`Referral bonus 5 OR from @${me.name}`); }
        me.points += 10;
        me.lastMine = Date.now();
      } else if (action === "checkin") {
        if (Date.now() - (me.checkIn ?? 0) < 86400000) return fail("Already checked in.");
        me.points += 2;
        me.checkIn = Date.now();
        me.history.unshift("Daily check-in +2 OR");
      } else if (action === "send") {
        const other = Object.values(db).find((u) => u.name === to);
        if (!other || other === me) return fail("Username not found.");
        if (!Number.isInteger(amount) || amount < 1 || amount > me.points) return fail("Enter a whole amount you have.");
        me.points -= amount;
        other.points += amount;
        me.history.unshift(`Sent ${amount} OR to @${other.name}`);
        other.history.unshift(`Received ${amount} OR from @${me.name}`);
      } else return fail("Unknown action.");
    }
    await redis.set("oriva-db", db);
    return Response.json({ user: db[address] });
  } catch {
    return fail("Server error. Check the database connection.");
  } finally {
    if (locked) await redis.del("oriva-lock");
  }
}
