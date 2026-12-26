import { Redis } from "@upstash/redis";
import { verifyMessage, getAddress, isAddress } from "ethers";

type User = { name: string; points: number; lastMine: number; lastTime: number; history: string[]; ref?: string; refs?: number; checkIn?: number };
const DAY = 86400000;
const NAME = /^[a-z0-9_]{3,20}$/;
class Fail extends Error {}

export async function POST(req: Request) {
  const redis = new Redis({
    url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN,
  });
  const locks: string[] = [];
  const lock = async (id: string) => {
    if ((await redis.set(`lock:${id}`, 1, { nx: true, ex: 10 })) !== "OK") throw new Fail("Busy. Try again.");
    locks.push(`lock:${id}`);
  };
  const get = (address: string) => redis.get<User>(`user:${address}`);
  const find = async (name: unknown) => {
    if (typeof name !== "string") return null;
    if (isAddress(name)) return (await get(getAddress(name))) ? getAddress(name) : null;
    return NAME.test(name) ? redis.get<string>(`name:${name}`) : null;
  };

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
    const hits = await redis.incr(`rate:${ip}`);
    if (hits === 1) await redis.expire(`rate:${ip}`, 60);
    if (hits > 60) throw new Fail("Too many requests. Wait a minute.");

    const { message, signature } = await req.json();
    const address = verifyMessage(message, signature);
    const { action, name, to, amount, time, ref, image } = JSON.parse(message);
    if (!(Math.abs(Date.now() - time) < 60000)) throw new Fail("Request expired. Check your phone time.");

    // one-time move from the old single record
    if (await redis.exists("oriva-db")) {
      await lock("migrate");
      const old = await redis.get<Record<string, User>>("oriva-db");
      if (old) {
        const tx = redis.multi();
        for (const [a, u] of Object.entries(old)) tx.set(`user:${a}`, u).set(`name:${u.name}`, a);
        tx.rename("oriva-db", "oriva-db-backup");
        await tx.exec();
      }
    }

    if (action === "me") return Response.json({ user: await get(address) });
    if (action === "lookup") {
      const a = await find(name);
      if (!a) throw new Fail("Username not found.");
      return Response.json({ found: { name: (await get(a))?.name, avatar: await redis.get<string>(`avatar:${a}`) } });
    }
    if (action === "avatar") {
      if (!(await get(address))) throw new Fail("Choose a username first.");
      if (typeof image !== "string" || image.length > 100000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image)) throw new Fail("Picture not accepted.");
      await redis.set(`avatar:${address}`, image);
      return Response.json({ ok: true });
    }
    await lock(address);
    let me = await get(address);
    if (me && time <= me.lastTime) throw new Fail("Duplicate request.");
    const tx = redis.multi();

    if (action === "register") {
      if (me) throw new Fail("You already have a username.");
      if (typeof name !== "string" || !NAME.test(name)) throw new Fail("Use 3-20 letters, numbers or _.");
      if ((await redis.set(`name:${name}`, address, { nx: true })) !== "OK") throw new Fail("Username taken.");
      me = { name, points: 0, lastMine: 0, lastTime: time, history: [], ref: (await find(ref)) ? ref : undefined };
    } else {
      if (!me) throw new Fail("Choose a username first.");
      me.lastTime = time;
      if (action === "mine") {
        if (Date.now() - me.lastMine < DAY) throw new Fail("Come back later.");
        const boss = me.lastMine === 0 ? await find(me.ref) : null;
        if (boss) {
          await lock(boss);
          const b = await get(boss);
          if (b && (b.refs ?? 0) < 20) {
            b.refs = (b.refs ?? 0) + 1;
            b.points += 5;
            b.history = [`Referral bonus 5 OR from @${me.name}|${time}`, ...b.history].slice(0, 50);
            tx.set(`user:${boss}`, b);
          }
        }
        me.points += 10;
        me.lastMine = Date.now();
        me.history.unshift(`Mined +10 OR|${time}`);
      } else if (action === "checkin") {
        if (Date.now() - (me.checkIn ?? 0) < DAY) throw new Fail("Already checked in.");
        me.points += 2;
        me.checkIn = Date.now();
        me.history.unshift(`Daily check-in +2 OR|${time}`);
      } else if (action === "send") {
        const other = await find(to);
        if (!other || other === address) throw new Fail("Username not found.");
        if (!Number.isInteger(amount) || amount < 1 || amount > me.points) throw new Fail("Enter a whole amount you have.");
        await lock(other);
        const o = await get(other);
        if (!o) throw new Fail("Username not found.");
        me.points -= amount;
        o.points += amount;
        me.history.unshift(`Sent ${amount} OR to @${o.name}|${time}`);
        o.history = [`Received ${amount} OR from @${me.name}|${time}`, ...o.history].slice(0, 50);
        tx.set(`user:${other}`, o);
      } else throw new Fail("Unknown action.");
    }
    me.history = me.history.slice(0, 50);
    tx.set(`user:${address}`, me);
    await tx.exec();
    return Response.json({ user: me });
  } catch (e) {
    const error = e instanceof Fail ? e.message : "Server error. Try again.";
    return Response.json({ error }, { status: 400 });
  } finally {
    if (locks.length) await redis.del(...locks);
  }
}
