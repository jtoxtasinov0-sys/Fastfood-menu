import { randomInt } from "node:crypto";
import { orderMessage, readOrder } from "../lib/order.js";
import { chatId, miniAppUser, tg, token } from "../lib/telegram.js";

// Best effort (per server instance). High on purpose: all guests of a cafe share one Wi-Fi address.
const hits = new Map();
function tooMany(ip, now = Date.now()) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 25;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST kerak" });
  if (tooMany(req.headers["x-real-ip"] || "?")) return res.status(429).json({ error: "Juda ko'p so'rov. Bir daqiqadan keyin urinib ko'ring" });
  let body;
  try { body = req.body; } catch { return res.status(400).json({ error: "Zakaz o'qilmadi" }); }
  const { error, order, call, table } = readOrder(body);
  if (error) return res.status(400).json({ error });
  if (!token() || !chatId()) return res.status(503).json({ code: "demo", error: "Telegram bot hali ulanmagan" });

  try {
    if (call) {
      await tg("sendMessage", { chat_id: chatId(), parse_mode: "HTML", text: `🙋 <b>${table}-stol</b> ofitsiant chaqiryapti`,
        reply_markup: { inline_keyboard: [[{ text: "✅ Bordim", callback_data: "bordim:0:0" }]] } });
      return res.status(200).json({ ok: true });
    }
    const number = randomInt(1000, 10000);
    const user = miniAppUser(body.initData);
    const tail = `${number}:${user?.id || 0}`;
    await tg("sendMessage", { chat_id: chatId(), parse_mode: "HTML", text: orderMessage(order, number, user),
      reply_markup: { inline_keyboard: [[
        { text: "✅ Qabul qilish", callback_data: `qabul:${tail}` },
        { text: "❌ Rad etish", callback_data: `rad:${tail}` },
      ]] } });
    return res.status(200).json({ ok: true, number, total: order.total });
  } catch (e) {
    console.error(e.message);
    return res.status(502).json({ error: "Zakaz yetib bormadi. Qayta urinib ko'ring yoki xodimga ayting" });
  }
}
