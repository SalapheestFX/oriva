const KEY = "oriva-bio";
const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const pack = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)));
const unpack = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function secret(id: Uint8Array, salt: Uint8Array) {
  const got: any = await navigator.credentials.get({ publicKey: {
    challenge: random(32), userVerification: "required",
    allowCredentials: [{ type: "public-key", id }],
    extensions: { prf: { eval: { first: salt } } },
  } as any });
  const bytes = got.getClientExtensionResults().prf?.results?.first;
  if (!bytes) throw new Error("unsupported");
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export const bioReady = () => !!localStorage.getItem(KEY);
export const bioOff = () => localStorage.removeItem(KEY);

export async function bioOn(password: string) {
  const made: any = await navigator.credentials.create({ publicKey: {
    challenge: random(32), rp: { name: "Oriva Wallet" },
    user: { id: random(16), name: "Oriva Wallet", displayName: "Oriva Wallet" },
    pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
    extensions: { prf: {} },
  } as any });
  const id = new Uint8Array(made.rawId), salt = random(32), iv = random(12);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await secret(id, salt), new TextEncoder().encode(password));
  localStorage.setItem(KEY, JSON.stringify({ id: pack(id), salt: pack(salt), iv: pack(iv), data: pack(data) }));
}

export async function bioUnlock() {
  const s = JSON.parse(localStorage.getItem(KEY)!);
  const key = await secret(unpack(s.id), unpack(s.salt));
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unpack(s.iv) }, key, unpack(s.data)));
}
