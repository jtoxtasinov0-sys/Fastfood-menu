// The whole menu lives here: the page draws it and the server prices orders from it.
// To sell this to another cafe, change BRAND and the lists below. Prices are in so'm.

export const BRAND = {
  name: "Qars Burger",
  phone: "+998 00 000 00 00", // demo: put the cafe's real number
  address: "Toshkent, Namuna ko'chasi, 1", // demo
  hours: "Har kuni 10:00 – 23:00", // demo
  tables: 20,
  deliveryFee: 15000,
};

export const CATEGORIES = [
  { id: "burger", name: "Burger" },
  { id: "lavash", name: "Lavash" },
  { id: "hotdog", name: "Hot-dog" },
  { id: "garnir", name: "Garnir" },
  { id: "ichimlik", name: "Ichimlik" },
  { id: "desert", name: "Desert" },
];

const MEAT_EXTRAS = [
  { id: "pishloq", name: "Qo'shimcha pishloq", price: 5000 },
  { id: "xalapeno", name: "Xalapeno", price: 3000 },
  { id: "kotlet", name: "Yana bitta kotlet", price: 14000 },
];
const WRAP_EXTRAS = [
  { id: "pishloq", name: "Qo'shimcha pishloq", price: 5000 },
  { id: "xalapeno", name: "Xalapeno", price: 3000 },
  { id: "gosht", name: "Go'shti ko'proq", price: 10000 },
];
const SAUCES = [
  { id: "ketchup", name: "Ketchup", price: 2000 },
  { id: "sarimsoqli", name: "Sarimsoqli sous", price: 3000 },
  { id: "pishloqli", name: "Pishloqli sous", price: 4000 },
];
const CUPS = [
  { id: "05", name: "0,5 l", price: 0 },
  { id: "1", name: "1 l", price: 6000 },
];

// top: shown under «Tavsiya». sizes: pick one (the first is the default). extras: pick any.
export const ITEMS = [
  { id: "cheeseburger", cat: "burger", name: "Chizburger", price: 32000, top: true, extras: MEAT_EXTRAS,
    text: "Mol go'shti kotleti, erigan chedder, pomidor va salat bargi" },
  { id: "double", cat: "burger", name: "Dabl burger", price: 45000, top: true, extras: MEAT_EXTRAS,
    text: "Ikki kotlet, ikki qavat chedder va qarsildoq mol go'shti" },
  { id: "chicken", cat: "burger", name: "Tovuq burger", price: 30000, extras: MEAT_EXTRAS.slice(0, 2),
    text: "Qarsildoq tovuq filesi va yangi karam salati" },
  { id: "spicy", cat: "burger", name: "Achchiq burger", price: 34000, extras: MEAT_EXTRAS.slice(0, 2),
    text: "Qarsildoq tovuq, xalapeno va achchiq qizil sous" },
  { id: "lavash", cat: "lavash", name: "Mol go'shtli lavash", price: 34000, top: true, extras: WRAP_EXTRAS,
    text: "Mol go'shti, pomidor, bodring, chips va oq sous" },
  { id: "lavash-pishloq", cat: "lavash", name: "Pishloqli lavash", price: 36000, extras: WRAP_EXTRAS,
    text: "Tovuq go'shti, pishloqli non va sarimsoqli sous" },
  { id: "doner", cat: "lavash", name: "Non doner", price: 30000, extras: WRAP_EXTRAS,
    text: "Issiq non ichida yupqa kesilgan go'sht va sabzavot" },
  { id: "hotdog", cat: "hotdog", name: "Klassik hot-dog", price: 18000, extras: SAUCES,
    text: "Mol go'shti sosiskasi, ketchup va xantal" },
  { id: "hotdog-big", cat: "hotdog", name: "Katta hot-dog", price: 26000, extras: SAUCES,
    text: "Erigan pishloq va qarsildoq piyoz bilan" },
  { id: "fri", cat: "garnir", name: "Kartoshka fri", price: 14000, top: true, extras: SAUCES,
    text: "Tilla rang, usti qarsildoq, ichi yumshoq" },
  { id: "curly", cat: "garnir", name: "Spiral fri", price: 17000, extras: SAUCES,
    text: "Ziravorli, spiral qilib kesilgan kartoshka" },
  { id: "nuggets", cat: "garnir", name: "Naggets, 9 dona", price: 24000, extras: SAUCES,
    text: "Tovuq filesidan, qarsildoq qobiqda" },
  { id: "strips", cat: "garnir", name: "Tovuq strips", price: 28000, extras: SAUCES,
    text: "Tovuq filesi bo'laklari, qizil sous bilan" },
  { id: "cola", cat: "ichimlik", name: "Kola", price: 10000, sizes: CUPS, top: true,
    text: "Muz bilan, sovuq" },
  { id: "limonad", cat: "ichimlik", name: "Limonad", price: 15000, sizes: CUPS,
    text: "Yangi limon, yalpiz va muz" },
  { id: "shake", cat: "desert", name: "Shokoladli kokteyl", price: 24000, top: true,
    text: "Sutli kokteyl, qaymoq va shokolad bo'laklari" },
  { id: "sundae", cat: "desert", name: "Qulupnayli muzqaymoq", price: 16000,
    text: "Vanilli muzqaymoq, qulupnay sousi" },
  { id: "donut", cat: "desert", name: "Shokoladli donat", price: 14000,
    text: "2 dona, shokolad glazur bilan" },
  { id: "kombo", cat: "burger", name: "Kombo", price: 49000, img: "hero-3", photo: true,
    text: "Chizburger, kartoshka fri va 0,5 l kola. Alohida olsangiz 56 000 so'm" },
];

export const SLIDES = [
  { img: "hero-1", title: "Qarsillaydi. To'ydiradi.", text: "Zakazdan keyin qovuriladi", item: "double" },
  { img: "hero-2", title: "Go'shti ko'p lavash", text: "Issiq, to'yimli, qo'lda o'ralgan", item: "lavash" },
  { img: "hero-3", title: "Uchalasi 49 000 so'm", text: "Chizburger, fri va kola", item: "kombo" },
];

export const PLACES = { stol: "Shu yerda", olib: "Olib ketaman", yetkaz: "Yetkazib bering" };

const byId = new Map(ITEMS.map((i) => [i.id, i]));
export const findItem = (id) => byId.get(id);

/** Turns {id, size, extras, qty} into a priced line, or null when anything in it is not on the menu. */
export function priceLine(line) {
  const item = byId.get(line?.id);
  const qty = line?.qty;
  if (!item || !Number.isInteger(qty) || qty < 1 || qty > 50) return null;
  const chosen = [];
  if (item.sizes) {
    const size = line.size ? item.sizes.find((s) => s.id === line.size) : item.sizes[0];
    if (!size) return null;
    chosen.push(size);
  } else if (line.size) return null;
  const extras = line.extras ?? [];
  if (!Array.isArray(extras) || new Set(extras).size !== extras.length) return null;
  for (const id of extras) {
    const extra = item.extras?.find((e) => e.id === id);
    if (!extra) return null;
    chosen.push(extra);
  }
  const unit = chosen.reduce((sum, c) => sum + c.price, item.price);
  return { item, qty, unit, total: unit * qty, details: chosen.map((c) => c.name) };
}

export const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0so'm";
