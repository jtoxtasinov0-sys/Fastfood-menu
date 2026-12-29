import { BRAND } from "../menu.js";
import { chatId, esc, same, siteUrl, tg, token, webhookSecret } from "../lib/telegram.js";

// button -> what staff see on the order, what a customer who ordered inside Telegram gets, the next button
const STEPS = {
  qabul: { mark: "✅ Qabul qildi", client: "qabul qilindi, tayyorlayapmiz 👨‍🍳", next: ["🍔 Tayyor", "tayyor"] },
  tayyor: { mark: "🍔 Tayyor dedi", client: "tayyor! 🍔" },
  rad: { mark: "❌ Rad etdi", client: "qabul qilinmadi. Batafsil: " + BRAND.phone },
  bordim: { mark: "✅ Bordi" },
};

async function onButton(q) {
  const [action, number, client] = String(q.data).split(":");
  const step = Object.hasOwn(STEPS, action) && STEPS[action];
  const msg = q.message;
  if (!step || !msg?.text || String(msg.chat.id) !== chatId()) return tg("answerCallbackQuery", { callback_query_id: q.id });
  // Telegram counts entities from the start of the text, so adding a line at the end keeps the bold parts.
  await tg("editMessageText", {
    chat_id: msg.chat.id, message_id: msg.message_id, entities: msg.entities,
    text: `${msg.text}\n${msg.text.includes("\n\n— ") ? "" : "\n"}— ${step.mark}: ${q.from.first_name}`,
    reply_markup: { inline_keyboard: step.next ? [[{ text: step.next[0], callback_data: `${step.next[1]}:${number}:${client}` }]] : [] },
  });
  let note = "Belgilandi";
  if (step.client && Number(client)) {
    try {
      await tg("sendMessage", { chat_id: Number(client), text: `№${number} zakazingiz ${step.client}` });
      note = "Mijozga xabar ketdi";
    } catch (e) {
      console.error(e.message);
      note = "Belgilandi, lekin mijozga xabar bormadi";
    }
  }
  return tg("answerCallbackQuery", { callback_query_id: q.id, text: note });
}

async function onMessage(m, req) {
  const command = (m.text || "").split(/[\s@]/)[0];
  const id = `Shu chatning ID raqami: <code>${m.chat.id}</code>\nUni Vercel'da CHAT_ID deb saqlang.`;
  if (command === "/id" || (command === "/start" && !chatId())) {
    return tg("sendMessage", { chat_id: m.chat.id, parse_mode: "HTML", text: id });
  }
  if (command === "/start" && m.chat.type === "private") {
    return tg("sendMessage", {
      chat_id: m.chat.id, parse_mode: "HTML",
      text: `Assalomu alaykum! <b>${esc(BRAND.name)}</b> menyusi shu yerda. Tanlang va zakaz bering, tayyor bo'lsa shu chatga yozamiz.`,
      reply_markup: { inline_keyboard: [[{ text: "🍔 Menyuni ochish", web_app: { url: siteUrl(req) } }]] },
    });
  }
}

export default async function handler(req, res) {
  if (!token() || !same(req.headers["x-telegram-bot-api-secret-token"], webhookSecret())) return res.status(401).end();
  try {
    if (req.body?.callback_query) await onButton(req.body.callback_query);
    else if (req.body?.message) await onMessage(req.body.message, req);
  } catch (e) {
    console.error(e.message);
  }
  return res.status(200).end(); // otherwise Telegram repeats the same update
}
