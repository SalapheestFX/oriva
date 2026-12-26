import { existsSync, readFileSync, writeFileSync } from "fs";
import { verifyMessage } from "ethers";

const FILE = "oriva-db.json";
type User = { name: string; points: number; lastMine: number; lastTime: number; history: string[] };
const fail = (error: string) => Response.json({ error }, { status: 400 });

export async function POST(req: Request) {
  try {
    const { message, signature } = await req.json();
    const address = verifyMessage(message, signature);
    const { action, name, to, amount, time } = JSON.parse(message);
    if (!(Math.abs(Date.now() - time) < 60000)) return fail("Request expired.");
    const db: Record<string, User> = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
    const me = db[address];
    if (action === "me") return Response.json({ user: me ?? null });
    if (me && time <= me.lastTime) return fail("Duplicate request.");

    if (action === "register") {
      if (me) return fail("You already have a username.");
      if (!/^[a-z0-9_]{3,20}$/.test(name)) return fail("Use 3-20 letters, numbers or _.");
      if (Object.values(db).some((u) => u.name === name)) return fail("Username taken.");
      db[address] = { name, points: 0, lastMine: 0, lastTime: time, history: [] };
    } else {
      if (!me) return fail("Choose a username first.");
      me.lastTime = time;
      if (action === "mine") {
        if (Date.now() - me.lastMine < 86400000) return fail("Come back later.");
        me.points += 10;
        me.lastMine = Date.now();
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
    writeFileSync(FILE, JSON.stringify(db));
    return Response.json({ user: db[address] });
  } catch {
    return fail("Something went wrong.");
  }
}
