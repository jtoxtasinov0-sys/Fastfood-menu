import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const token = () => (process.env.BOT_TOKEN || "").trim();
export const chatId = () => (process.env.CHAT_ID || "").trim();
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Telegram echoes this in a header, so only Telegram can call our webhook. */
export const webhookSecret = () => createHash("sha256").update("webhook:" + token()).digest("hex");

export function same(a, b) {
  const x = Buffer.from(String(a ?? "")), y = Buffer.from(String(b ?? ""));
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function tg(method, body) {
  let data;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    data = await res.json();
  } catch (e) {
    throw new Error(`Telegram ${method}: ${e.name}`); // never the URL: it holds the token
  }
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description}`);
  return data.result;
}

/** The Telegram user who opened the menu inside Telegram, or null when the signature is not valid. */
export function miniAppUser(initData, now = Date.now()) {
  if (typeof initData !== "string" || !initData || initData.length > 4096) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  params.delete("hash");
  const check = [...params].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const key = createHmac("sha256", "WebAppData").update(token()).digest();
  if (!same(createHmac("sha256", key).update(check).digest("hex"), hash)) return null;
  if (now / 1000 - Number(params.get("auth_date")) > 86400) return null;
  try {
    const user = JSON.parse(params.get("user"));
    return Number.isSafeInteger(user?.id) ? user : null;
  } catch {
    return null;
  }
}

export const siteUrl = (req) =>
  `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers["x-forwarded-host"] || req.headers.host}`;
