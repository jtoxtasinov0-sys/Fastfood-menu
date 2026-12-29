import { BRAND, CATEGORIES, ITEMS, PLACES, SLIDES, findItem, money, priceLine } from "./menu.js";

const $ = (s, el = document) => el.querySelector(s);
const view = $("#view"), sheet = $("#sheet");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const icon = (n) => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const BURGER = `<svg viewBox="8 8 48 50" aria-hidden="true"><path d="M13 30c0-11 8-17 19-17s19 6 19 17z"/><path d="m12 38 7 4 6.500-4 6.500 4 6.500-4 6.500 4 7-4"/><path d="M14 49c2 3 5 4 9 4h18c4 0 7-1 9-4"/></svg>`;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

function load(store, key, fallback) {
  try { return JSON.parse(store.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(store, key, value) {
  try { store.setItem(key, JSON.stringify(value)); } catch { /* private mode: works until the tab closes */ }
}

// --- state: the cart and past orders stay on the phone, the table only until the tab closes
const list = (key) => { const v = load(localStorage, key, []); return Array.isArray(v) ? v : []; };
let cart = list("cart").filter(priceLine);
let orders = list("orders");
const guest = { name: "", phone: "", address: "", ...load(localStorage, "guest", {}) };
let where = load(sessionStorage, "where", { place: "stol", table: null });
let note = "";
let homeCat = "top";
let sending = false;

// The NFC tag on table 5 opens the site with ?stol=5
const tagTable = Number(new URLSearchParams(location.search).get("stol"));
if (Number.isInteger(tagTable) && tagTable >= 1 && tagTable <= BRAND.tables) {
  where = { place: "stol", table: tagTable };
  save(sessionStorage, "where", where);
}

// Opened from the bot: Telegram puts signed user data after #, and the bot can then report the order's status.
const initData = new URLSearchParams(location.hash.slice(1)).get("tgWebAppData") || load(sessionStorage, "tg", "");
if (initData) {
  save(sessionStorage, "tg", initData);
  const s = document.createElement("script");
  s.src = "https://telegram.org/js/telegram-web-app.js";
  s.onload = () => { window.Telegram.WebApp.ready(); window.Telegram.WebApp.expand(); };
  document.head.append(s);
}

const count = () => cart.reduce((n, l) => n + l.qty, 0);
const total = () => cart.reduce((n, l) => n + priceLine(l).total, 0) + (where.place === "yetkaz" ? BRAND.deliveryFee : 0);
const whereText = () => where.place !== "stol" ? PLACES[where.place] : where.table ? `${where.table}-stol` : "Stolni tanlang";

// --- pieces
const pic = (i, cls = "") => `<img class="pic ${i.photo ? "photo" : ""} ${cls}" src="/img/${i.img || i.id}.webp" alt="" width="560" height="560" ${cls ? "" : 'loading="lazy"'}>`;
const cost = (n) => `<div class="cost">${money(n).replace(/\u00a0so'm$/, "")} <small>so'm</small></div>`;
const addButton = (i) => `<button type="button" class="add" data-do="add" data-id="${i.id}" aria-label="${esc(i.name)}ni savatga qo'shish">${icon("plus")}</button>`;
const card = (i) => `<article class="card"><button type="button" data-do="item" data-id="${i.id}">${pic(i)}<h3>${esc(i.name)}</h3>${cost(i.price)}</button>${addButton(i)}</article>`;
const row = (i) => `<article class="row"><button type="button" data-do="item" data-id="${i.id}">${pic(i)}<div><h3>${esc(i.name)}</h3><p>${esc(i.text)}</p>${cost(i.price)}</div></button>${addButton(i)}</article>`;
const qty = (n, attrs) => `<div class="qty"><button type="button" data-do="less" ${attrs} aria-label="Kamaytirish">${icon("minus")}</button><b>${n}</b><button type="button" data-do="more" ${attrs} aria-label="Ko'paytirish">${icon("plus")}</button></div>`;
const closeButton = `<button type="button" class="round x" data-do="close" aria-label="Yopish">${icon("close")}</button>`;

// --- pages
function homeGrid() {
  const items = homeCat === "top" ? ITEMS.filter((i) => i.top) : ITEMS.filter((i) => i.cat === homeCat);
  const title = homeCat === "top" ? "Ko'p olinadi" : CATEGORIES.find((c) => c.id === homeCat).name;
  return `<div class="head"><h2>${title}</h2><a href="#menu">Hammasi ${icon("arrow")}</a></div><div class="grid">${items.map(card).join("")}</div>`;
}

const pages = {
  home() {
    const kombo = findItem("kombo");
    view.innerHTML = `
    <header class="top">
      <h1 class="brand">${BURGER}<div><b>${esc(BRAND.name.split(" ")[0])}</b><span>${esc(BRAND.name.split(" ").slice(1).join(" "))}</span></div></h1>
      <button type="button" class="round" data-do="call" aria-label="Ofitsiantni chaqirish">${icon("bell")}</button>
      <a class="round" href="tel:${BRAND.phone.replace(/\s/g, "")}" aria-label="Telefon qilish">${icon("phone")}</a>
    </header>
    <div class="place">
      <button type="button" data-do="place">${icon("pin")}<div><small>Qayerga</small><strong><span id="where">${whereText()}</span>${icon("down")}</strong></div></button>
      <button type="button" data-do="search" aria-label="Taom qidirish">${icon("search")}</button>
    </div>
    <section class="hero" aria-label="Takliflar">
      <div class="slides">${SLIDES.map((s, n) => `<button type="button" class="slide" data-do="item" data-id="${s.item}"><img src="/img/${s.img}.webp" alt="" ${n ? 'loading="lazy"' : ""}><div><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p><span class="pill">Tanlash ${icon("arrow")}</span></div></button>`).join("")}</div>
      <div class="dots">${SLIDES.map((_, n) => `<button type="button" data-do="dot" data-n="${n}" aria-label="${n + 1}-taklif" aria-current="${!n}"><i></i></button>`).join("")}</div>
    </section>
    <div class="cats">
      ${[{ id: "top", name: "Tavsiya" }, ...CATEGORIES].map((c) => `<button type="button" class="cat" data-do="cat" data-id="${c.id}" aria-pressed="${c.id === homeCat}">${c.id === "top" ? icon("star") : `<img src="/img/i-${c.id}.webp" alt="">`}${c.name}</button>`).join("")}
    </div>
    <section id="picks">${homeGrid()}</section>
    <section class="offer"><div class="seal">${BURGER}</div><div><h2>Kombo ${money(kombo.price)}</h2><p>Chizburger, fri va kola birga arzonroq</p></div><button type="button" class="pill red" data-do="add" data-id="kombo">Qo'shish</button></section>`;
    const slides = $(".slides");
    slides.addEventListener("scroll", () => {
      const n = Math.round(slides.scrollLeft / slides.clientWidth);
      view.querySelectorAll(".dots button").forEach((d, i) => d.setAttribute("aria-current", i === n));
    }, { passive: true });
  },

  menu() {
    view.innerHTML = `<div class="finder"><label class="field">${icon("search")}<input id="q" type="search" placeholder="Taom qidirish" aria-label="Taom qidirish" autocomplete="off" enterkeyhint="search"></label>
      <nav class="chips" aria-label="Turlari">${CATEGORIES.map((c, n) => `<a href="#menu" data-do="jump" data-id="${c.id}" aria-current="${!n}">${c.name}</a>`).join("")}</nav></div><div id="results"></div>`;
    const results = $("#results"), chips = $(".chips");
    const draw = () => {
      const plain = (s) => s.toLowerCase().replace(/[ʻʼ‘’`']/g, "");
      const q = plain($("#q").value.trim());
      chips.hidden = !!q;
      const found = ITEMS.filter((i) => plain(i.name + " " + i.text).includes(q));
      results.innerHTML = q
        ? found.length ? `<section class="section">${found.map(row).join("")}</section>`
          : `<div class="empty"><h2>Topilmadi</h2><p>Boshqa so'z bilan qidirib ko'ring, masalan «lavash»</p></div>`
        : CATEGORIES.map((c) => `<section class="section" id="cat-${c.id}"><h2>${c.name}</h2>${ITEMS.filter((i) => i.cat === c.id).map(row).join("")}</section>`).join("");
    };
    draw();
    $("#q").addEventListener("input", draw);
  },

  orders() {
    view.innerHTML = `<div class="page"><h1>Zakazlarim</h1>${orders.length
      ? orders.map((o, n) => `<article class="past"><header><span>№${o.number}</span><span>${money(o.total)}</span></header>
        <p>${esc(o.when)}, ${esc(o.where)}</p><p>${esc(o.lines.map((l) => `${l.qty} × ${findItem(l.id)?.name || l.id}`).join(", "))}</p>
        <button type="button" class="link" data-do="again" data-n="${n}">Yana shuni olish</button></article>`).join("")
      : `<div class="empty"><img src="/img/fri.webp" alt=""><h2>Hali zakaz yo'q</h2><p>Bergan zakazlaringiz shu yerda turadi</p><a class="pill red" href="#menu">Menyuni ochish</a></div>`}</div>`;
  },

  info() {
    view.innerHTML = `<div class="page"><h1>${esc(BRAND.name)}</h1><div class="facts">
      <a href="tel:${BRAND.phone.replace(/\s/g, "")}">${icon("phone")}<span>${esc(BRAND.phone)}</span></a>
      <a href="https://maps.google.com/?q=${encodeURIComponent(BRAND.address)}" target="_blank" rel="noopener">${icon("pin")}<span>${esc(BRAND.address)}</span></a>
      <div>${icon("shop")}<span>${esc(BRAND.hours)}</span></div>
      <button type="button" data-do="call">${icon("bell")}<span>Ofitsiantni chaqirish</span></button></div></div>`;
  },
};

function show() {
  const name = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : "home";
  if (sheet.open) sheet.close();
  pages[name]();
  document.querySelectorAll(".nav a").forEach((a) => a.hash === "#" + name ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo({ top: 0, behavior: "instant" });
}

function refresh() {
  save(localStorage, "cart", cart);
  const n = count();
  $("#badge").textContent = n;
  $("#badge").hidden = !n;
  $(".nav-cart").setAttribute("aria-label", n ? `Savat, ${n} ta` : "Savat bo'sh");
}

// --- cart
const keyOf = (l) => [l.id, l.size || "", ...[...(l.extras || [])].sort()].join("|");
function put(line) {
  const same = cart.find((l) => keyOf(l) === keyOf(line));
  if (same) same.qty = Math.min(50, same.qty + line.qty);
  else cart.push(line);
  refresh();
}
const simpleLine = (i) => ({ id: i.id, ...(i.sizes && { size: i.sizes[0].id }), extras: [], qty: 1 });

let toastTimer;
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  if (t.showPopover) { if (t.matches(":popover-open")) t.hidePopover(); t.showPopover(); }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.hidePopover?.(), 1800);
}

/** The dish itself drops into the cart button: the one flourish of the page. */
function fly(id, from) {
  const badge = $("#badge"), end = $(".nav-cart").getBoundingClientRect();
  if (calm || !from) return;
  const item = findItem(id), r = from.getBoundingClientRect(), img = new Image();
  img.src = `/img/${item.photo ? "cheeseburger" : item.id}.webp`;
  img.className = "fly";
  Object.assign(img.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px" });
  document.body.append(img);
  const dx = end.left + end.width / 2 - r.left - r.width / 2, dy = end.top + end.height / 2 - r.top - r.width / 2;
  img.animate([
    { transform: "none" },
    { transform: `translate(${dx * 0.45}px, ${Math.min(dy * 0.2, dy) - 50}px) scale(.8) rotate(-12deg)`, offset: 0.4 },
    { transform: `translate(${dx}px, ${dy}px) scale(.15) rotate(20deg)`, opacity: 0.6 },
  ], { duration: 620, easing: "cubic-bezier(.45,0,.4,1)" }).onfinish = () => {
    img.remove();
    badge.animate([{ transform: "scale(1.6)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
  };
}

// --- sheets
function openSheet(html, keepScroll) {
  const top = sheet.scrollTop;
  sheet.innerHTML = html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = keepScroll ? top : 0;
}

let draft;
function itemSheet(id) {
  const i = findItem(id);
  draft = simpleLine(i);
  const plus = (o) => (o.price ? "+" + money(o.price) : "");
  openSheet(`${closeButton}${i.photo ? "" : '<div style="height:26px"></div>'}${pic(i, "big")}<form class="in" id="item-form" style="padding-top:0"><h2>${esc(i.name)}</h2><p>${esc(i.text)}</p>
    ${i.sizes ? `<fieldset><legend>Hajmi</legend>${i.sizes.map((o, n) => `<label class="opt"><input type="radio" name="size" value="${o.id}" ${n ? "" : "checked"}><span>${o.name}</span>${plus(o)}</label>`).join("")}</fieldset>` : ""}
    ${i.extras ? `<fieldset><legend>Qo'shimcha</legend>${i.extras.map((o) => `<label class="opt"><input type="checkbox" name="extras" value="${o.id}"><span>${esc(o.name)}</span>${plus(o)}</label>`).join("")}</fieldset>` : ""}</form>
    <div class="foot">${qty(1, 'data-draft="1"')}<button type="button" class="main" data-do="put">Qo'shish <span id="unit"></span></button></div>`);
  $(".big", sheet).alt = i.name;
  const update = () => {
    const f = new FormData($("#item-form"));
    if (i.sizes) draft.size = f.get("size");
    draft.extras = f.getAll("extras");
    $("#unit").textContent = money(priceLine(draft).total);
    $(".foot b", sheet).textContent = draft.qty;
  };
  draft.update = update;
  $("#item-form").addEventListener("change", update);
  update();
}

const placeFields = () => `<div class="seg" role="radiogroup" aria-label="Qayerga">${Object.entries(PLACES).map(([id, name]) => `<label><input type="radio" name="place" value="${id}" ${where.place === id ? "checked" : ""}>${name}</label>`).join("")}</div>
  ${where.place === "stol" ? `<fieldset><legend>Stol raqami</legend><div class="seg tables" style="margin-top:6px">${Array.from({ length: BRAND.tables }, (_, n) => `<label><input type="radio" name="table" value="${n + 1}" ${where.table === n + 1 ? "checked" : ""}>${n + 1}</label>`).join("")}</div></fieldset>` : ""}`;

function placeSheet(title = "Qayerga olib boraylik?") {
  openSheet(`${closeButton}<div class="in"><h2>${title}</h2><div id="place-form">${placeFields()}</div></div><div class="foot"><button type="button" class="main" data-do="close">Tayyor</button></div>`);
}

function cartSheet(error = "", keep = false) {
  if (!cart.length) {
    return openSheet(`${closeButton}<div class="in"><h2>Savat</h2></div><div class="empty"><img src="/img/cheeseburger.webp" alt=""><h2>Savat bo'sh</h2><p>Menyudan yoqqanini tanlang</p><button type="button" class="pill red" data-do="to-menu">Menyuni ochish</button></div>`);
  }
  const field = (name, label, attrs) => `<label class="text">${label}<input name="${name}" value="${esc(guest[name])}" ${attrs}></label>`;
  const table = where.place === "stol" && where.table;
  openSheet(`${closeButton}<form class="in" id="cart-form" novalidate><h2>Savat</h2><div style="margin-top:12px">${cart.map((l, n) => {
    const p = priceLine(l);
    return `<div class="line">${pic(p.item)}<div><h3>${esc(p.item.name)}</h3>${p.details.length ? `<p>${esc(p.details.join(", "))}</p>` : ""}<div class="cost">${money(p.total)}</div></div>${qty(l.qty, `data-n="${n}"`)}</div>`;
  }).join("")}</div>
    ${table ? `<div class="line" style="grid-template-columns:1fr auto"><h3>${table}-stolga olib boramiz</h3><button type="button" class="link" data-do="place">O'zgartirish</button></div>` : placeFields()}
    ${where.place === "stol" ? "" : field("name", "Ismingiz", 'autocomplete="name"') + field("phone", "Telefon raqamingiz", 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+998 90 123 45 67"')}
    ${where.place === "yetkaz" ? field("address", "Manzil", 'autocomplete="street-address" placeholder="Ko\'cha, uy, mo\'ljal"') : ""}
    <label class="text">Izoh<textarea name="note" rows="2" maxlength="300" placeholder="Masalan: piyozsiz bo'lsin">${esc(note)}</textarea></label>
    <div class="sum">${where.place === "yetkaz" ? `<div><span>Yetkazish</span><span>${money(BRAND.deliveryFee)}</span></div>` : ""}<div><span>Jami</span><span>${money(total())}</span></div><p>To'lov joyida: naqd yoki karta bilan</p></div>
    ${error ? `<div class="error" role="alert">${esc(error)}</div>` : ""}</form>
    <div class="foot"><button type="button" class="main" data-do="send" ${sending ? "disabled" : ""}>${sending ? "Yuborilyapti…" : `Zakaz berish, ${money(total())}`}</button></div>`, keep);
  if (error) $(".error", sheet).scrollIntoView({ block: "center" });
}

async function post(body) {
  let res, data;
  try {
    res = await fetch("/api/order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, initData }), signal: AbortSignal.timeout(15000) });
  } catch (e) {
    throw new Error(e.name === "TimeoutError" ? "Javob kelmadi. Qayta yuborishdan oldin xodimdan so'rang: zakaz yetgan bo'lishi mumkin" : "Internet yo'q. Ulanib, qayta bosing");
  }
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) throw Object.assign(new Error(data.error || "Zakaz ketmadi. Birozdan keyin qayta bosing"), { code: data.code });
  return data;
}

const DEMO = "Bu demo menyu: Telegram bot hali ulanmagan, shuning uchun zakaz hech kimga ketmadi.";

async function send() {
  if (sending) return;
  if (where.place === "stol" && !where.table) return cartSheet("Stol raqamini tanlang", true);
  if (where.place !== "stol" && guest.phone.replace(/\D/g, "").length < 9) return cartSheet("Telefon raqamingizni to'liq yozing", true);
  if (where.place === "yetkaz" && guest.address.trim().length < 5) return cartSheet("Manzilni yozing", true);
  sending = true;
  cartSheet("", true);
  const lines = cart.map(({ id, size, extras, qty: n }) => ({ id, size, extras, qty: n }));
  const extra = where.place === "stol" ? {} : guest;
  try {
    const done = await post({ place: where.place, table: where.table, lines, note, ...extra });
    orders = [{ number: done.number, total: done.total, lines, where: whereText(), when: new Date().toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) }, ...orders].slice(0, 20);
    save(localStorage, "orders", orders);
    cart = [];
    note = "";
    sending = false;
    refresh();
    const next = where.place === "stol" ? `Tayyor bo'lsa ${where.table}-stolga olib boramiz.` : "Tez orada telefon qilib tasdiqlaymiz.";
    openSheet(`<div class="in done"><div class="ok">${icon("check")}</div><h2>Zakaz ketdi, №${done.number}</h2><p>${next}${initData ? " Holatini botga yozib turamiz." : ""}</p></div><div class="foot"><button type="button" class="main" data-do="finish">Yaxshi</button></div>`);
  } catch (e) {
    sending = false;
    cartSheet(e.code === "demo" ? DEMO : e.message, true);
  }
}

function callSheet() {
  if (where.place !== "stol" || !where.table) {
    where = { place: "stol", table: null };
    return placeSheet("Qaysi stoldasiz?");
  }
  openSheet(`${closeButton}<div class="in"><h2>Ofitsiantni chaqiraymi?</h2><p>${where.table}-stolga keladi</p><div id="call-error"></div></div><div class="foot"><button type="button" class="main ghost" data-do="place">Boshqa stol</button><button type="button" class="main" data-do="call-now">Chaqirish</button></div>`);
}

// --- one listener for every button
const actions = {
  item: (d) => itemSheet(d.id),
  add(d, el) {
    put(simpleLine(findItem(d.id)));
    fly(d.id, el.closest(".card, .row")?.querySelector(".pic") || el);
    toast(`${findItem(d.id).name} savatda`);
  },
  put() {
    const { update, ...line } = draft;
    put(line);
    const from = $(".big", sheet);
    fly(line.id, from);
    sheet.close();
    toast(`${findItem(line.id).name} savatda`);
  },
  less: (d) => step(d, -1),
  more: (d) => step(d, 1),
  cart: () => cartSheet(),
  send,
  place: () => placeSheet(),
  call: callSheet,
  async "call-now"(d, el) {
    el.disabled = true;
    try {
      await post({ kind: "call", table: where.table });
      sheet.close();
      toast("Ofitsiant chaqirildi");
    } catch (e) {
      el.disabled = false;
      $("#call-error").innerHTML = `<div class="error" role="alert">${esc(e.code === "demo" ? "Bu demo menyu: Telegram bot hali ulanmagan, chaqiruv ketmadi." : e.message)}</div>`;
    }
  },
  close: () => sheet.close(),
  finish: () => { sheet.close(); location.hash = "orders"; },
  "to-menu": () => { sheet.close(); location.hash = "menu"; },
  search() { history.pushState(null, "", "#menu"); show(); $("#q").focus(); },
  cat(d) {
    homeCat = d.id;
    view.querySelectorAll(".cat").forEach((c) => c.setAttribute("aria-pressed", c.dataset.id === homeCat));
    $("#picks").innerHTML = homeGrid();
  },
  jump(d, el, ev) {
    ev.preventDefault();
    view.querySelectorAll(".chips a").forEach((a) => a.setAttribute("aria-current", a === el));
    $("#cat-" + d.id).scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  },
  dot: (d) => $(".slides").scrollTo({ left: d.n * $(".slides").clientWidth, behavior: calm ? "auto" : "smooth" }),
  again(d) {
    const lines = orders[d.n].lines.filter(priceLine);
    lines.forEach((l) => put({ ...l }));
    if (lines.length) cartSheet();
    else toast("Bu taomlar menyuda yo'q");
  },
};
function step(d, by) {
  if (d.draft) {
    draft.qty = Math.max(1, Math.min(50, draft.qty + by));
    return draft.update();
  }
  const line = cart[d.n];
  line.qty = Math.min(50, line.qty + by);
  if (line.qty < 1) cart.splice(d.n, 1);
  refresh();
  cartSheet("", true);
}

document.addEventListener("click", (ev) => {
  if (ev.target === sheet) return sheet.close(); // the dark area around the sheet
  const el = ev.target.closest("[data-do]");
  if (el) actions[el.dataset.do](el.dataset, el, ev);
});
sheet.addEventListener("submit", (ev) => ev.preventDefault());
sheet.addEventListener("input", (ev) => {
  const { name, value } = ev.target;
  if (name === "note") note = value;
  else if (name in guest) { guest[name] = value; save(localStorage, "guest", guest); }
});
sheet.addEventListener("change", (ev) => {
  const { name, value } = ev.target;
  if (name !== "place" && name !== "table") return;
  if (name === "place") where = { place: value, table: null };
  else where = { place: "stol", table: Number(value) };
  save(sessionStorage, "where", where);
  if ($("#where")) $("#where").textContent = whereText();
  if ($("#cart-form")) cartSheet("", true);
  else $("#place-form").innerHTML = placeFields();
  $(`input[name=${name}][value="${value}"]`, sheet)?.focus();
});
// Menu page: the chip follows the section on screen
addEventListener("scroll", () => {
  if (!$(".chips") || $(".chips").hidden) return;
  let now = CATEGORIES[0].id;
  for (const c of CATEGORIES) if ($("#cat-" + c.id)?.getBoundingClientRect().top < 160) now = c.id;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = CATEGORIES.at(-1).id;
  view.querySelectorAll(".chips a").forEach((a) => {
    const on = a.dataset.id === now;
    if (on && a.getAttribute("aria-current") !== "true") $(".chips").scrollTo({ left: a.offsetLeft - 60 });
    a.setAttribute("aria-current", on);
  });
}, { passive: true });
addEventListener("hashchange", show);

document.title = `${BRAND.name} — menyu`;
refresh();
show();
