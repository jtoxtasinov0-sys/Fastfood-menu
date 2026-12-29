import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { ITEMS, SLIDES, CATEGORIES, findItem, priceLine } from "../menu.js";
import { orderMessage, readOrder } from "../lib/order.js";
import { miniAppUser, webhookSecret } from "../lib/telegram.js";
import orderApi from "../api/order.js";
import telegramApi from "../api/telegram.js";

process.env.BOT_TOKEN = "1:test";
process.env.CHAT_ID = "-100";
const lines = [{ id: "cola", size: "1", qty: 2 }, { id: "double", extras: ["pishloq"], qty: 1 }];

const sent = [];
let fail = false;
globalThis.fetch = async (url, o) => {
  sent.push([url.split("/").pop(), JSON.parse(o.body)]);
  return { json: async () => (fail ? { ok: false, description: "x" } : { ok: true, result: {} }) };
};
async function run(api, body, headers = {}) {
  const out = {};
  const res = { status: (c) => ((out.code = c), res), json: (b) => (out.body = b), end: () => {}, setHeader() {} };
  sent.length = 0;
  await api({ method: "POST", body, headers }, res);
  return out;
}
const signed = (user, date = Math.floor(Date.now() / 1000)) => {
  const p = { auth_date: String(date), user: JSON.stringify(user) };
  const check = Object.keys(p).sort().map((k) => `${k}=${p[k]}`).join("\n");
  const key = createHmac("sha256", "WebAppData").update("1:test").digest();
  return new URLSearchParams({ ...p, hash: createHmac("sha256", key).update(check).digest("hex") }).toString();
};

test("menu: ids unique, pictures exist, categories known", () => {
  assert.equal(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
  for (const i of ITEMS) {
    assert.ok(existsSync(new URL(`../img/${i.img || i.id}.webp`, import.meta.url)), i.id);
    assert.ok(CATEGORIES.some((c) => c.id === i.cat));
  }
  for (const s of SLIDES) assert.ok(findItem(s.item));
});

test("prices come from the menu, bad lines are refused", () => {
  const { order } = readOrder({ place: "stol", table: 5, total: 1, lines: lines.map((l) => ({ ...l, price: 1 })) });
  assert.equal(order.total, 2 * 16000 + 50000);
  for (const bad of [{ id: "yoq", qty: 1 }, { id: "cola", qty: 0 }, { id: "cola", qty: 1.5 }, { id: "cola", qty: -1 },
    { id: "cola", size: "9", qty: 1 }, { id: "double", extras: ["x"], qty: 1 },
    { id: "double", extras: ["pishloq", "pishloq"], qty: 1 }, null]) assert.equal(priceLine(bad), null);
});

test("each place asks for what it needs", () => {
  assert.ok(readOrder({ place: "stol", table: 999, lines }).error);
  assert.ok(readOrder({ place: "olib", lines }).error);
  assert.ok(readOrder({ place: "yetkaz", phone: "+998901234567", lines }).error);
  assert.ok(readOrder({ place: "toString", lines }).error);
  const { order } = readOrder({ place: "yetkaz", phone: "+998901234567", address: "Chilonzor 5", lines });
  assert.equal(order.total, 82000 + 15000);
});

test("customer text cannot inject HTML", () => {
  const { order } = readOrder({ place: "stol", table: 1, note: "<b>x</b>", lines });
  assert.match(orderMessage(order, 1, null), /&lt;b&gt;x/);
  assert.doesNotMatch(orderMessage(order, 1, null), /\n\n\n/);
});

test("order goes to the staff chat with buttons", async () => {
  const r = await run(orderApi, { place: "stol", table: 5, lines, initData: signed({ id: 77 }) });
  assert.equal(r.code, 200);
  assert.equal(sent[0][1].chat_id, "-100");
  assert.equal(sent[0][1].reply_markup.inline_keyboard[0][0].callback_data, `qabul:${r.body.number}:77`);
});

test("a failed send is not reported as success; no bot = demo", async () => {
  fail = true;
  assert.equal((await run(orderApi, { place: "stol", table: 5, lines })).code, 502);
  fail = false;
  delete process.env.CHAT_ID;
  assert.equal((await run(orderApi, { place: "stol", table: 5, lines })).body.code, "demo");
  process.env.CHAT_ID = "-100";
});

test("Telegram user signature", () => {
  assert.equal(miniAppUser(signed({ id: 77 })).id, 77);
  assert.equal(miniAppUser(signed({ id: 77 }).replace("77", "78")), null);
  assert.equal(miniAppUser(signed({ id: 77 }, 1000)), null);
});

test("webhook: secret required; accept edits the order and tells the customer; other chats ignored", async () => {
  const update = (chat) => ({ callback_query: { id: "q", data: "qabul:1234:77", from: { first_name: "Ali" },
    message: { message_id: 9, chat: { id: chat }, text: "Zakaz", entities: [] } } });
  assert.equal((await run(telegramApi, update(-100))).code, 401);
  const h = { "x-telegram-bot-api-secret-token": webhookSecret() };
  await run(telegramApi, update(-100), h);
  assert.deepEqual(sent.map((s) => s[0]), ["editMessageText", "sendMessage", "answerCallbackQuery"]);
  assert.equal(sent[0][1].reply_markup.inline_keyboard[0][0].callback_data, "tayyor:1234:77");
  assert.equal(sent[1][1].chat_id, 77);
  await run(telegramApi, update(5), h);
  assert.deepEqual(sent.map((s) => s[0]), ["answerCallbackQuery"]);
});
