import { BRAND, PLACES, money, priceLine } from "../menu.js";
import { esc } from "./telegram.js";

const text = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

function table(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= BRAND.tables ? n : null;
}

/** Checks what the browser sent. Prices always come from menu.js, never from the browser. */
export function readOrder(body) {
  if (!body || typeof body !== "object") return { error: "Zakaz bo'sh" };
  if (body.kind === "call") {
    const t = table(body.table);
    return t ? { call: true, table: t } : { error: "Stol raqami noto'g'ri" };
  }
  if (!Object.hasOwn(PLACES, body.place)) return { error: "Qayerga kerakligini tanlang" };
  if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length > 30) return { error: "Savat bo'sh" };
  const lines = body.lines.map(priceLine);
  if (lines.includes(null)) return { error: "Menyu yangilangan. Sahifani yangilab, qaytadan tanlang" };

  const order = {
    place: body.place, lines,
    name: text(body.name, 60), phone: text(body.phone, 25), address: text(body.address, 200), note: text(body.note, 300),
  };
  if (order.place === "stol") {
    order.table = table(body.table);
    if (!order.table) return { error: "Stol raqamini tanlang" };
  } else {
    const digits = order.phone.replace(/\D/g, "").length;
    if (digits < 9 || digits > 15) return { error: "Telefon raqamini to'liq yozing" };
    if (order.place === "yetkaz" && order.address.length < 5) return { error: "Manzilni yozing" };
  }
  order.delivery = order.place === "yetkaz" ? BRAND.deliveryFee : 0;
  order.total = lines.reduce((sum, l) => sum + l.total, order.delivery);
  return { order };
}

export function orderMessage(order, number, user) {
  const where = { stol: `🍽 <b>${order.table}-stol</b>`, olib: "🛍 <b>Olib ketadi</b>", yetkaz: "🛵 <b>Yetkazish</b>" }[order.place];
  const rows = order.lines.map((l) =>
    `${l.qty} × ${esc(l.item.name)} — ${money(l.total)}` + (l.details.length ? `\n     <i>${esc(l.details.join(", "))}</i>` : ""));
  const about = [
    order.name && `👤 ${esc(order.name)}`,
    order.phone && `📞 ${esc(order.phone)}`,
    order.address && order.place === "yetkaz" && `📍 ${esc(order.address)}`,
    order.note && `💬 ${esc(order.note)}`,
    user?.username && `✈️ @${esc(user.username)}`,
  ].filter(Boolean);
  const sum = [order.delivery && `Yetkazish — ${money(order.delivery)}`, `<b>Jami: ${money(order.total)}</b>`].filter(Boolean);
  return [[`🔔 <b>Yangi zakaz №${number}</b>`, where], rows, sum, about]
    .filter((part) => part.length).map((part) => part.join("\n")).join("\n\n");
}
