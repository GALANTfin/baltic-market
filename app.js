"use strict";
// Switch back to the checkout preview when the shops are ready.
const SHOP_ENABLED = false;
document.body.classList.toggle("catalog-only", !SHOP_ENABLED);
document.getElementById("cartBtn").hidden = !SHOP_ENABLED;
const $ = (s) => document.querySelector(s),
  langs = ["FI", "EN", "RU", "UA"];
let lang = localStorage.lang || "FI";
if (!langs.includes(lang)) lang = "FI";
const t = (fi, ru, en, uk) => ({ FI: fi, EN: en, RU: ru, UA: uk })[lang],
  name = (p) => p.name[lang],
  money = (n) =>
    new Intl.NumberFormat(
      lang === "UA"
        ? "uk-UA"
        : lang === "RU"
          ? "ru-FI"
          : lang === "EN"
            ? "en-FI"
            : "fi-FI",
      { style: "currency", currency: "EUR", currencyDisplay: "narrowSymbol" },
    ).format(n / 100);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const packageLabel = (w) =>
  lang === "UA"
    ? w
        .replace(".", ",")
        .replace(
          / (kg|g|ml|l)$/,
          (_, u) => " " + { kg: "кг", g: "г", ml: "мл", l: "л" }[u],
        )
    : w;
const company = "Elizium Oy";
const cats = () => CATEGORIES.map((c) => t(...c)),
  cities = ["Kajaani", "Iisalmi", "Kokkola", "Kuopio", "Jyväskylä"];
let store =
    SHOP_ENABLED && cities.includes(localStorage.bmStore)
      ? localStorage.bmStore
      : "",
  cart = {};
try {
  if (SHOP_ENABLED) cart = JSON.parse(localStorage.bmCartV2 || "{}") || {};
} catch {}
cart = Object.fromEntries(
  Object.entries(cart).filter(
    ([id, n]) =>
      PRODUCTS.some((p) => p.id === id) &&
      Number.isInteger(n) &&
      n > 0 &&
      n <= 99,
  ),
);
let cat = -1,
  query = "",
  onlyStock = false,
  sort = "default";
const product = (id) => PRODUCTS.find((p) => p.id === id);
const stock = (p) =>
  p.stock === null
    ? Infinity
    : store
      ? p.stock[store]
      : Math.max(...Object.values(p.stock));
const total = () =>
  Object.entries(cart).reduce(
    (sum, [id, n]) => sum + product(id).priceCents * n,
    0,
  );
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
const icon = (type = "bag") =>
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  ({
    bag: '<path d="M5 8h14l2 13H3L5 8Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
    image:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    wallet:
      '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18m-14 6h3"/>',
  }[type] || "") +
  "</svg>";
function persist() {
  if (!SHOP_ENABLED) return;
  if (count()) localStorage.bmCartV2 = JSON.stringify(cart);
  else localStorage.removeItem("bmCartV2");
  if (store) localStorage.bmStore = store;
  else localStorage.removeItem("bmStore");
  $("#count").textContent = count();
}
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("visible"), 2400);
}
function add(id, delta = 1) {
  if (!SHOP_ENABLED) return;
  const p = product(id);
  if (!p) return;
  if (!store && delta > 0) return pick(id);
  let n = (cart[id] || 0) + delta;
  if (delta > 0 && n > stock(p)) {
    toast(
      t(
        "Ei tarpeeksi varastossa",
        "Недостаточно товара",
        "Not enough stock",
        "Недостатньо товару",
      ),
    );
    return;
  }
  if (n <= 0) delete cart[id];
  else cart[id] = n;
  persist();
  drawCart();
  refreshQty(id);
  if (delta > 0) {
    toast(
      t(
        "Lisätty ostoskoriin",
        "Добавлено в корзину",
        "Added to cart",
        "Додано до кошика",
      ),
    );
    if (!reduceMotion())
      $("#count").animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.09)" },
          { transform: "scale(1)" },
        ],
        { duration: 280 },
      );
  }
}
function removeItem(id) {
  delete cart[id];
  persist();
  drawCart();
  refreshQty(id);
}
function setStore(value) {
  store = cities.includes(value) ? value : "";
  persist();
  render(false);
}
const stockLabel = (p) =>
  p.stock === null
    ? t(
        "Tarkista saatavuus",
        "Уточните наличие",
        "Check availability",
        "Уточніть наявність",
      )
    : stock(p) > 0
      ? store
        ? t("Varastossa", "В наличии", "In stock", "У наявності")
        : t(
            "Saatavilla myymälöissä",
            "Есть в магазинах",
            "Available in stores",
            "Є в магазинах",
          )
      : t(
          "Ei varastossa",
          "Нет в наличии",
          "Out of stock",
          "Немає в наявності",
        );
const media = (p) =>
  p.image
    ? '<img loading="lazy" src="' +
      esc(p.image) +
      '" alt="' +
      esc(name(p)) +
      '">'
    : '<div class="placeholder">' +
      icon("image") +
      "<span>" +
      t("Kuva tulossa", "Фото скоро", "Photo coming soon", "Фото незабаром") +
      "</span></div>";
const addLabel = () =>
  t("Lisää koriin", "В корзину", "Add to cart", "До кошика");
const NEW_ITEMS = -2;
const arrivalIds = new Set(window.marketPromotions?.arrival?.productIds || []);
const newTitle = () => t("Uutuudet", "Новинки", "New arrivals", "Новинки");
function categoryOptions() {
  return [
    [-1, t("Kaikki", "Все", "All", "Усі")],
    ...(arrivalIds.size ? [[NEW_ITEMS, newTitle()]] : []),
    ...cats().map((c, i) => [i, c]),
  ];
}
const askLabel = () =>
  t(
    "Kysy saatavuutta",
    "Уточнить наличие",
    "Ask about availability",
    "Уточнити наявність",
  );
function availability(p) {
  return `<button class="ask" data-ask="${esc(p.id)}" onclick="askStore(this.dataset.ask)" aria-label="${askLabel()} · ${esc(name(p))}">${askLabel()}</button>`;
}
function askStore(id) {
  const p = product(id);
  if (!p) return;
  const item = name(p) + " · " + packageLabel(p.weight);
  const number = phoneNumber.replace(/\D/g, "");
  const links = locations
    .map(([city]) => {
      const msg = t(
        `Hei! Onko teillä tätä tuotetta myymälässä (${city})? ${item}`,
        `Здравствуйте! Подскажите, есть ли в магазине в городе ${city} такой товар — ${item}?`,
        `Hi! Do you have this product at your ${city} store? ${item}`,
        `Добрий день! Підкажіть, чи є в магазині в місті ${city} такий товар — ${item}?`,
      );
      return `<a class="choice" href="https://wa.me/${number}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer">${city} <small>WhatsApp ↗</small></a>`;
    })
    .join("");
  panel(
    askLabel(),
    `<strong>${esc(item)}</strong><p>${t("Valitse myymälä ja lähetä kysymys WhatsAppissa.", "Выберите магазин и отправьте вопрос в WhatsApp.", "Choose a store and send your question on WhatsApp.", "Оберіть магазин і надішліть запит у WhatsApp.")}</p>${links}<a class="ask-call" href="tel:+${number}">${t("Soita", "Позвонить", "Call", "Зателефонувати")} · ${phoneNumber}</a>`,
  );
}
function card(p) {
  const ok = SHOP_ENABLED && stock(p) > 0;
  return (
    '<article class="product"><a class="product-media" href="#product/' +
    p.id +
    '">' +
    (arrivalIds.has(p.id)
      ? `<span class="new-badge">${t("Uutuus", "Новинка", "New", "Новинка")}</span>`
      : "") +
    media(p) +
    '</a><div class="info"><span class="muted">' +
    (p.id === "podravka"
      ? t("Keitot", "Супы", "Soups", "Супи")
      : cats()[p.category]) +
    " · " +
    esc(packageLabel(p.weight)).replace(" ", "&nbsp;") +
    '</span><a href="#product/' +
    p.id +
    '"><h3>' +
    esc(name(p)) +
    "</h3></a>" +
    (!SHOP_ENABLED
      ? `<strong class="price">${money(p.priceCents)}</strong>${availability(p)}`
      : '<span class="stock ' +
        (p.stock === null ? "unknown" : ok ? "in" : "out") +
        '"><i></i>' +
        stockLabel(p) +
        '</span><div class="product-bottom"><strong class="price">' +
        money(p.priceCents) +
        '</strong><button class="add-icon" ' +
        (ok ? "" : "disabled") +
        " onclick=\"add('" +
        p.id +
        '\')" aria-label="' +
        esc(addLabel() + " " + name(p)) +
        '">' +
        (ok ? "+" : "–") +
        '</button></div><div data-qty="' +
        p.id +
        '">' +
        adjust(p) +
        '</div><button class="add-full" ' +
        (ok ? "" : "disabled") +
        " onclick=\"add('" +
        p.id +
        "')\">" +
        (ok
          ? addLabel()
          : t("Ei saatavilla", "Недоступно", "Unavailable", "Недоступно")) +
        "</button>") +
    "</div></article>"
  );
}
const allLocations = [
  ["Kajaani", "Kasarminkatu 6 H1", 245.1, 245.2, 295, 229],
  ["Kokkola", "Mannerheiminaukio 7", 162.3, 259.7, 101, 267],
  ["Iisalmi", "Satamakatu 8", 235.4, 270.3, 367, 290],
  ["Kuopio", "", 244.2, 295.8, 317, 370],
  ["Jyväskylä", "", 209.5, 320.5, 147, 354],
];
const locations = SHOP_ENABLED
  ? allLocations
  : allLocations.filter(([, address]) => address);
// Boundary data: Natural Earth (public domain).
const finlandOutline =
  "M180.8 185.0L178.9 178.0L177.9 175.3L176.3 172.0L173.5 170.3L173.0 169.4L172.6 168.0L172.5 166.0L172.1 163.1L172.3 160.8L172.6 159.3L173.8 158.4L175.6 155.7L175.9 153.7L176.1 150.7L176.9 148.1L177.8 146.8L177.6 145.7L177.0 144.2L175.6 142.1L173.7 139.5L172.2 137.0L171.5 134.7L171.2 132.6L171.3 130.7L171.8 129.4L173.7 127.8L173.9 127.1L173.2 123.5L171.9 122.9L169.7 122.5L168.4 122.5L168.2 122.1L168.1 121.4L168.4 119.9L169.1 118.2L169.7 117.2L169.7 116.3L169.0 113.1L168.8 109.3L169.0 106.3L171.4 104.1L171.5 103.3L168.5 100.9L166.4 98.2L165.7 96.6L163.3 96.4L161.8 91.8L159.6 89.6L157.4 87.6L156.1 86.7L148.5 84.0L145.5 83.4L142.0 81.8L139.3 79.8L137.0 78.5L135.1 76.9L132.4 75.4L131.6 74.1L128.7 71.7L127.3 70.1L122.5 67.1L122.4 66.0L122.3 64.8L122.1 64.4L117.2 62.2L118.2 61.0L122.0 60.9L125.2 62.0L125.9 61.5L126.3 60.5L124.9 56.5L125.2 55.5L126.6 54.2L128.8 53.2L132.3 53.1L134.7 53.2L135.2 53.3L138.8 57.7L141.8 62.0L143.4 63.9L147.4 69.1L148.9 72.1L149.4 74.2L151.0 74.2L156.6 75.2L161.3 76.0L162.6 77.2L165.8 76.9L168.3 75.8L172.7 74.5L173.9 72.8L175.4 71.0L178.0 71.3L180.8 72.7L184.0 74.6L186.8 75.4L190.7 76.8L192.4 78.6L194.9 79.1L197.6 77.3L199.1 72.5L200.5 70.4L202.4 68.8L204.7 68.1L206.4 67.9L207.6 66.7L209.5 64.0L209.8 60.7L209.5 54.8L209.8 52.9L211.3 49.7L213.3 41.2L214.2 38.8L215.3 37.3L216.8 36.4L219.5 33.9L223.5 28.8L224.5 28.4L227.3 28.1L230.8 28.3L234.0 29.2L234.3 29.2L235.7 28.7L238.3 27.1L242.7 24.0L245.5 23.1L248.0 23.3L250.9 26.7L254.8 30.5L257.4 32.3L264.4 35.8L270.5 38.1L274.0 45.6L272.3 48.6L271.5 49.7L268.4 52.7L265.2 56.9L265.0 59.1L266.1 61.3L267.4 62.8L266.2 63.2L262.5 65.1L260.2 66.3L257.5 67.2L258.2 68.5L262.7 68.7L263.4 69.1L263.9 69.7L264.0 70.7L263.5 72.3L258.6 81.2L258.5 83.0L260.1 88.2L262.3 94.4L269.1 97.1L274.2 99.2L277.4 104.3L282.8 110.9L285.6 113.4L285.8 114.2L284.9 118.8L281.5 123.4L278.3 127.3L275.0 131.9L272.4 135.9L269.6 140.7L269.2 142.3L269.2 143.7L269.7 145.3L273.3 151.2L274.7 154.2L276.4 157.4L277.8 160.9L278.6 164.0L280.1 167.1L281.0 168.7L282.5 170.9L284.3 174.1L284.9 176.7L287.6 185.7L287.8 188.0L287.7 189.7L286.5 190.1L283.9 190.4L281.0 191.5L280.9 191.9L282.7 194.0L281.1 197.6L280.9 202.8L279.1 205.5L278.9 206.2L279.0 206.7L279.3 207.1L282.6 207.8L282.9 208.6L282.9 210.1L282.6 211.5L281.0 212.5L279.2 214.1L278.8 215.5L278.9 216.8L279.5 219.0L280.6 221.5L282.1 223.0L287.3 224.5L288.0 225.8L288.3 227.5L288.2 229.1L285.7 232.4L285.8 233.7L286.8 236.8L287.9 239.7L293.0 242.9L294.8 244.6L295.2 246.0L295.5 248.2L295.5 250.7L295.1 252.8L293.5 255.6L289.8 261.1L286.1 263.2L285.8 263.7L287.0 265.4L293.5 272.4L297.8 275.7L303.5 280.2L307.3 283.7L308.5 286.2L310.1 289.0L311.9 291.3L313.2 293.3L313.7 294.6L313.6 296.0L311.9 300.1L310.9 303.3L309.1 308.0L307.4 311.3L302.8 317.3L296.2 324.8L294.6 327.0L291.5 330.9L286.2 338.8L284.8 340.6L280.4 346.8L278.4 348.8L276.9 350.7L272.5 356.7L267.9 361.2L263.3 365.4L261.9 367.5L260.2 369.1L258.2 370.7L257.3 371.5L252.7 377.3L246.4 385.2L245.7 385.4L244.0 386.6L241.5 387.0L240.3 387.9L236.4 385.1L235.7 384.9L233.4 385.6L231.1 387.7L227.0 388.3L224.9 389.0L223.6 389.9L223.4 387.7L223.9 384.9L224.8 383.0L224.9 381.7L224.2 381.9L222.9 384.6L222.2 387.9L220.8 389.5L217.7 390.1L214.6 387.6L213.2 387.6L214.1 389.4L214.7 391.5L214.6 392.6L213.0 392.4L211.2 393.6L209.6 395.4L208.9 395.4L207.8 392.9L205.9 394.1L204.2 395.7L200.8 396.2L198.8 398.2L195.2 399.6L193.3 399.6L188.8 401.3L187.3 403.8L186.0 404.8L184.2 404.0L178.5 405.3L173.0 406.9L170.7 406.8L168.3 406.1L165.9 408.4L163.3 411.5L160.4 412.6L159.3 412.2L160.2 410.6L162.1 408.9L163.4 406.7L163.6 404.8L162.7 404.0L161.4 403.8L159.9 401.9L158.4 397.6L157.6 397.4L157.2 398.5L156.7 401.7L156.3 402.7L155.5 403.4L154.6 404.2L153.6 404.5L150.3 404.5L149.9 402.9L149.9 402.2L150.5 400.0L150.0 399.6L150.5 397.9L151.2 398.0L152.2 397.8L152.6 396.9L152.6 395.9L151.3 395.6L151.2 394.9L152.4 392.0L152.5 391.1L152.1 391.0L151.4 391.3L146.6 390.4L140.8 386.6L139.4 386.4L138.5 383.0L137.1 383.4L135.0 385.4L133.5 383.9L131.8 382.9L131.4 381.4L131.4 379.1L131.3 376.4L130.8 373.3L130.5 368.8L130.8 365.3L132.1 362.8L132.6 361.1L133.2 356.9L133.4 352.0L133.0 350.3L133.1 349.2L134.2 349.2L133.9 348.2L133.5 347.7L133.0 346.6L133.4 346.0L134.7 346.0L134.8 345.6L134.9 345.1L133.9 342.3L133.8 340.9L132.5 336.8L130.9 332.8L128.6 330.0L129.4 325.3L130.4 321.1L130.2 319.1L129.8 316.6L127.0 313.9L126.6 310.0L125.9 305.9L126.1 303.4L126.6 301.5L127.5 299.6L132.2 293.5L132.5 290.3L135.7 290.1L134.2 287.3L133.9 285.7L133.8 283.8L138.4 282.6L140.1 283.6L144.2 282.3L147.8 279.8L147.7 278.5L147.1 277.3L146.4 275.0L146.9 274.3L148.2 274.8L147.6 273.6L147.7 272.4L149.2 272.9L151.5 269.6L151.6 267.0L155.6 265.6L160.3 260.4L162.4 258.7L164.5 257.5L168.9 252.3L170.8 252.0L171.8 248.5L175.5 243.8L176.6 243.2L178.4 238.9L183.0 234.0L185.9 227.8L187.5 225.5L188.0 223.2L189.8 223.0L191.5 221.2L195.0 220.0L198.4 220.3L199.9 221.2L201.2 220.9L201.1 218.8L200.1 217.5L200.9 216.2L202.7 215.2L202.5 213.1L202.1 211.9L200.6 210.2L201.4 206.4L201.5 202.2L202.3 197.4L200.4 194.8L193.1 190.5L191.8 190.7L190.1 190.1L188.5 186.8L189.2 184.0L189.3 183.0L188.6 183.0L187.6 184.4L185.3 185.9L182.3 184.7L180.8 185.0ZM141.9 392.8L140.6 393.0L138.7 391.1L138.5 390.4L139.2 389.9L138.7 388.4L138.9 387.7L140.3 388.9L141.1 390.3L140.3 390.7L141.6 392.1L141.9 392.8ZM127.9 282.4L128.1 283.1L129.2 282.9L130.6 281.7L131.6 282.3L131.5 284.1L130.8 284.0L130.6 283.7L129.7 284.8L129.6 285.4L128.6 285.8L126.7 284.0L125.5 281.1L128.3 281.0L128.0 281.8L127.9 282.4ZM145.2 391.5L147.4 392.4L148.4 392.1L149.5 394.1L147.6 395.3L147.5 396.9L148.2 397.9L148.5 399.3L146.6 399.3L145.8 398.1L145.4 396.6L144.5 395.5L143.4 394.7L143.9 393.6L144.3 392.1L145.2 391.5ZM132.1 385.5L131.9 387.2L130.6 387.0L129.4 387.4L128.4 385.6L127.9 382.7L128.0 382.0L128.8 381.3L129.4 383.0L132.1 385.5ZM139.0 400.3L137.2 401.6L136.5 401.3L136.7 399.1L137.8 398.0L139.6 397.9L139.0 400.3ZM135.3 401.5L133.7 401.9L132.7 400.8L133.1 400.0L134.2 399.1L135.4 399.2L135.7 400.2L135.3 401.5ZM193.3 215.9L190.6 217.2L188.4 216.4L188.4 214.0L189.7 212.8L192.1 212.3L195.5 213.5L196.0 214.1L194.1 214.6L193.3 215.9Z";
function locationsMap() {
  const outline = `<svg viewBox="0 0 420 450" aria-hidden="true"><path class="finland-outline" d="${finlandOutline}"/><text class="map-country" x="233" y="183" text-anchor="middle">SUOMI</text>${locations.map(([, addr, x, y, px, py]) => `<path class="pin-lead" d="M${x} ${y}L${px} ${py}"/><circle class="pin-anchor ${addr ? "" : "city-only"}" cx="${x}" cy="${y}" r="4.3"/>`).join("")}</svg>`;
  const pins = locations
    .map(
      ([city, addr, , , x, y], i) =>
        `<button type="button" class="location-pin ${addr ? "" : "city-only"}" style="--x:${x / 4.2}%;--y:${y / 4.5}%" aria-label="${city}" aria-pressed="false" onclick="highlightLocation(this,${i})">${i + 1}</button>`,
    )
    .join("");
  const rows = locations
    .map(
      ([city, addr], i) =>
        `<li class="location-row" tabindex="-1"><span class="location-number ${addr ? "" : "city-only"}" aria-hidden="true">${i + 1}</span><div><h3>${city}</h3>${addr ? `<p>${addr}</p><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(addr + ", " + city + ", Finland")}" target="_blank" rel="noopener noreferrer">${t("Reittiohjeet", "Как добраться", "Directions", "Як дістатися")} →</a>` : ""}</div></li>`,
    )
    .join("");
  return `<div class="location-layout"><figure class="location-figure"><div class="location-map"><div class="location-canvas">${outline}${pins}</div></div></figure><ol class="location-list">${rows}</ol></div>`;
}
function highlightLocation(pin, index) {
  const region = pin.closest(".location-layout");
  region
    .querySelectorAll(".location-pin")
    .forEach((el) =>
      el.setAttribute("aria-pressed", el === pin ? "true" : "false"),
    );
  const rows = region.querySelectorAll(".location-row");
  rows.forEach((row, i) => row.classList.toggle("highlighted", i === index));
  const row = rows[index];
  const box = row.getBoundingClientRect();
  const header = $("header").getBoundingClientRect();
  if (box.top < header.bottom + 8 || box.bottom > innerHeight - 8)
    row.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
}

function heading(a, b = "") {
  return '<div class="sectionHead"><h2>' + a + "</h2>" + b + "</div>";
}
const storeOptions = () =>
  `<option disabled value="" ${store ? "" : "selected"}>` +
  t(
    "Valitse myymälä",
    "Выберите магазин",
    "Choose a store",
    "Оберіть магазин",
  ) +
  "</option>" +
  locations
    .map(
      ([city, addr]) =>
        '<option value="' +
        city +
        '" ' +
        (store === city ? "selected" : "") +
        ">" +
        city +
        (addr ? " · " + esc(addr) : "") +
        "</option>",
    )
    .join("");
let bagPlayed = false;
function bagScene() {
  const label = t(
    "Toista animaatio",
    "Повторить анимацию",
    "Replay animation",
    "Повторити анімацію",
  );
  return `<button type="button" class="groceries" aria-label="${label}" title="${label}">
    <span class="bag-shadow"></span>
    <span class="carrier">
      <span class="loop back-loop"></span>
      <span class="piece dill"></span>
      <span class="bag-opening">
        <span class="piece rye"></span>
        <span class="piece sausage"></span>
        <span class="piece kefir"></span>
      </span>
      <span class="loop"></span>
      <span class="piece paper"></span>
    </span>
    <span class="radish-track"><span class="piece radishes"></span></span>
  </button>`;
}

function setupBag(autoplay) {
  const scene = $(".groceries");
  if (!scene) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const syncMotion = () => {
    scene.disabled = motion.matches;
  };
  syncMotion();
  function play() {
    syncMotion();
    if (scene.disabled) return;
    scene.classList.remove("packing");
    void scene.offsetWidth;
    scene.classList.add("packing");
    bagPlayed = true;
  }
  scene.onclick = play;
  if (!autoplay || bagPlayed || scene.disabled) return;
  scene.classList.add("waiting");
  const sprite = new Image();
  sprite.src = "assets/bag.webp";
  sprite
    .decode()
    .then(() => {
      scene.classList.remove("waiting");
      if (scene.isConnected && !bagPlayed) play();
    })
    .catch(() => scene.classList.remove("waiting"));
}

function home() {
  return (
    '<section class="hero"><div class="hero-orb"></div><div class="copy"><span class="eyebrow">' +
    t(
      "Baltian ja Euroopan makuja",
      "Вкусы Балтии и Европы",
      "Flavours of the Baltics and Europe",
      "Смаки Балтії та Європи",
    ) +
    "</span><h1>" +
    t(
      "Tutut maut.<br><em>Uudet löydöt.</em>",
      "Знакомые вкусы.<br><em>Новые открытия.</em>",
      "Familiar flavours.<br><em>New discoveries.</em>",
      "Знайомі смаки.<br><em>Нові відкриття.</em>",
    ) +
    "</h1><p>" +
    (!SHOP_ENABLED
      ? t(
          "Tutustu valikoimaan ja kysy tuotteista suoraan myymälästä.",
          "Загляните в каталог и уточните наличие в ближайшем магазине.",
          "Browse the range and ask your nearest store about availability.",
          "Перегляньте каталог і уточніть наявність у найближчому магазині.",
        )
      : t(
          "Löydä suosikkisi ja nouda ostoksesi lähimmästä myymälästämme.",
          "Любимые продукты из Балтии и Европы. Выбирайте онлайн и забирайте в магазине.",
          "Find your favourites and collect your shopping from your chosen store.",
          "Улюблені продукти з країн Балтії та Європи. Обирайте онлайн і забирайте в магазині.",
        )) +
    '</p><a class="primary-link" href="#catalog">' +
    t(
      "Tutustu valikoimaan",
      "Смотреть каталог",
      "Explore products",
      "Переглянути каталог",
    ) +
    ' <span>→</span></a><div class="hero-meta"><span>' +
    (!SHOP_ENABLED
      ? `<a href="#locations">${locations.map(([c]) => c).join(" · ")} →</a>`
      : "5 " +
        t("myymälää", "магазинов", "stores", "магазинів") +
        "</span><span> / </span><span>" +
        t("Nouto myymälästä", "Самовывоз", "Store pickup", "Самовивіз")) +
    "</span></div></div>" +
    bagScene() +
    '<svg class="wave wave-back" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path fill="#d9eaf8" d="M0 50 Q300 -20 600 50 T1200 50 V90 H0Z"/></svg><svg class="wave" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path fill="#fff" d="M0 65 Q300 5 600 65 T1200 65 V90 H0Z"/></svg></section><section class="section reveal">' +
    heading(
      t(
        "Tutustu osastoihin",
        "Категории товаров",
        "Shop by category",
        "Категорії товарів",
      ),
    ) +
    '<div class="category-grid">' +
    cats()
      .map(
        (c, i) =>
          '<a class="category-tile" href="#catalog" onclick="onlyStock=false;cat=' +
          i +
          ';query=\'\'"><span class="art">' +
          art(i) +
          "</span><b>" +
          c +
          "</b><span>→</span></a>",
      )
      .join("") +
    '</div></section><section id="picks" class="section reveal">' +
    weekly() +
    '</section><section class="section reveal">' +
    heading(
      t(
        "Suosikkeja valikoimastamme",
        "Популярные товары",
        "Popular products",
        "Популярні товари",
      ),
      '<a href="#catalog" onclick="cat=-1">' +
        t("Kaikki tuotteet", "Все товары", "All products", "Усі товари") +
        " →</a>",
    ) +
    '<div class="grid">' +
    homeSelection.popular.map((id) => card(product(id))).join("") +
    "</div></section>" +
    promotions() +
    about()
  );
}
function promotions() {
  const { arrival, offer } = window.marketPromotions || {};
  const news = arrival?.[lang],
    sale = offer?.[lang];
  const banner =
    arrival?.enabled && news
      ? `<div class="feature-banner">
 <div><span class="eyebrow">Baltic Market</span><h2>${esc(news.title)}</h2><p>${esc(news.text)}</p>
 <a class="primary-link light" href="#new" onclick="onlyStock=false;sort='default';query=''">${esc(news.link)} →</a></div>
 <figure><img loading="lazy" src="${esc(arrival.image)}" alt="${esc(news.alt)}"></figure></div>`
      : "";
  const ticket =
    offer?.enabled && sale
      ? `<div class="promo-ticket"><div class="promo-value">−${esc(offer.percent)}<span>%</span></div><div class="promo-copy">
 <span class="eyebrow">${esc(sale.label)}</span><h2>${esc(sale.title)}</h2><p>${esc(sale.text)}</p></div>
 <a class="promo-stores" href="#locations">${shopTitle()} →</a></div>`
      : "";
  return banner || ticket
    ? `<section class="section reveal" id="offers">${banner}${ticket}</section>`
    : "";
}
function catalog() {
  return (
    '<section class="section catalog-page"><div class="page-intro"><h1>' +
    t("Tuotteet", "Каталог", "Products", "Каталог") +
    '</h1></div><div class="catalog-controls"><label><span>' +
    t("Hae tuotteita", "Поиск товаров", "Search products", "Пошук товарів") +
    '</span><input id="search" type="search" placeholder="' +
    t("Hae nimellä…", "По названию…", "Search by name…", "За назвою…") +
    '" value="' +
    esc(query) +
    '" oninput="query=this.value;filter()"></label><button class="filters" aria-expanded="false" onclick="this.setAttribute(&quot;aria-expanded&quot;,this.parentNode.classList.toggle(&quot;expanded&quot;))">' +
    t("Suodattimet", "Фильтры", "Filters", "Фільтри") +
    "</button>" +
    (SHOP_ENABLED
      ? "<label><span>" +
        t(
          "Myymälän saatavuus",
          "Наличие в магазине",
          "Store availability",
          "Наявність у магазині",
        ) +
        '</span><select onchange="setStore(this.value)">' +
        storeOptions() +
        "</select></label>"
      : "") +
    "<label><span>" +
    t("Järjestä", "Сортировка", "Sort by", "Сортування") +
    '</span><select id="sort" onchange="sort=this.value;filter()"><option value="default">' +
    t("Suositellut", "Рекомендуемые", "Featured", "Рекомендовані") +
    '</option><option value="low">' +
    t(
      "Hinta: nouseva",
      "Цена: по возрастанию",
      "Price: low to high",
      "Спочатку дешевші",
    ) +
    '</option><option value="high">' +
    t(
      "Hinta: laskeva",
      "Цена: по убыванию",
      "Price: high to low",
      "Спочатку дорожчі",
    ) +
    '</option></select></label></div><div class="categories">' +
    categoryOptions()
      .map(
        ([id, label]) =>
          `<button data-cat="${id}" class="${cat === id ? "active" : ""}" aria-pressed="${cat === id}" onclick="switchCat(${id})">${esc(label)}</button>`,
      )
      .join("") +
    '</div><div class="catalog-meta"><span id="resultCount" aria-live="polite"></span>' +
    (SHOP_ENABLED
      ? '<label class="check"><input type="checkbox" ' +
        (onlyStock ? "checked" : "") +
        ' onchange="onlyStock=this.checked;filter()">' +
        t(
          "Vain saatavilla",
          "Только в наличии",
          "In stock only",
          "Лише в наявності",
        ) +
        "</label>"
      : "") +
    '</div><div id="results" class="grid"></div></section>'
  );
}
function filter() {
  let el = $("#results");
  if (!el) return;
  let list = PRODUCTS.filter(
    (p) =>
      (cat === NEW_ITEMS
        ? arrivalIds.has(p.id)
        : cat === -1 || p.category === cat) &&
      (!SHOP_ENABLED || !onlyStock || (p.stock !== null && stock(p) > 0)) &&
      matches(p),
  );
  if (sort === "default")
    list.sort(
      (a, b) => Number(arrivalIds.has(b.id)) - Number(arrivalIds.has(a.id)),
    );
  if (!SHOP_ENABLED && sort === "default")
    list.sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)));
  if (sort === "low") list.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "high") list.sort((a, b) => b.priceCents - a.priceCents);
  $("#resultCount").textContent = resultText(list.length);
  el.innerHTML =
    list.map(card).join("") ||
    '<p class="empty-results">' +
      t(
        "Ei hakutuloksia.",
        "Ничего не найдено.",
        "No products found.",
        "Нічого не знайдено.",
      ) +
      "</p>";
}
function detail(p) {
  if (!p)
    return (
      '<section class="section"><h2>' +
      t(
        "Tuotetta ei löytynyt",
        "Товар не найден",
        "Product not found",
        "Товар не знайдено",
      ) +
      '</h2><a href="#catalog">← ' +
      t("Tuotteet", "Каталог", "Products", "Каталог") +
      "</a></section>"
    );
  return (
    `<section class="section detail-page"><a href="${cat === NEW_ITEMS ? "#new" : "#catalog"}">← ` +
    (cat === NEW_ITEMS
      ? newTitle()
      : t("Tuotteet", "Каталог", "Products", "Каталог")) +
    '</a><div class="detail"><div class="detail-media">' +
    media(p) +
    '</div><div><span class="eyebrow">' +
    (p.id === "podravka"
      ? t("Keitot", "Супы", "Soups", "Супи")
      : cats()[p.category]) +
    "</span><h1>" +
    esc(name(p)) +
    "</h1><p>" +
    esc(packageLabel(p.weight)).replace(" ", "&nbsp;") +
    '</p><strong class="price">' +
    money(p.priceCents) +
    "</strong>" +
    (!SHOP_ENABLED
      ? availability(p)
      : '<p class="stock ' +
        (p.stock === null ? "unknown" : stock(p) > 0 ? "in" : "out") +
        '"><i></i>' +
        stockLabel(p) +
        "</p><label>" +
        t("Myymälä", "Магазин", "Store", "Магазин") +
        '<select onchange="setStore(this.value)">' +
        storeOptions() +
        '</select></label><div data-qty="' +
        p.id +
        '">' +
        adjust(p) +
        '</div><div class="detail-action"><button ' +
        (stock(p) > 0 ? "" : "disabled") +
        " onclick=\"add('" +
        p.id +
        "')\">" +
        addLabel() +
        "</button></div>") +
    "<h3>" +
    t(
      "Tuotetiedot",
      "Информация о товаре",
      "Product information",
      "Інформація про товар",
    ) +
    "</h3>" +
    foodPanel(p) +
    "</div></div></section>"
  );
}
let draft = {};
function captureContact() {
  const form = $("#checkout");
  if (form && $("#drawer").open) draft = Object.fromEntries(new FormData(form));
}
function contactFields() {
  const fields = [
    [
      "name",
      "text",
      t("Etu- ja sukunimi", "Имя и фамилия", "Full name", "Ім’я та прізвище"),
      t(
        "Esim. Toni Salmela",
        "Например, Тони Салмела",
        "E.g. Toni Salmela",
        "Наприклад, Тоні Салмела",
      ),
    ],
    [
      "phone",
      "tel",
      t("Puhelinnumero", "Номер телефона", "Phone number", "Номер телефону"),
      "+358 40 123 4567",
    ],
    [
      "email",
      "email",
      t(
        "Sähköposti (valinnainen)",
        "Эл. почта (необязательно)",
        "Email (optional)",
        "Електронна пошта (необов’язково)",
      ),
      "toni.salmela@example.com",
    ],
    [
      "note",
      "textarea",
      t(
        "Lisätiedot (valinnainen)",
        "Комментарий (необязательно)",
        "Notes (optional)",
        "Коментар (необов’язково)",
      ),
      t(
        "Esim. Pakkaa pakasteet erikseen.",
        "Например, упакуйте заморозку отдельно.",
        "E.g. Please pack frozen items separately.",
        "Наприклад, запакуйте заморожені продукти окремо.",
      ),
    ],
  ];
  return fields
    .map(([key, type, label, hint]) => {
      const value = esc(draft[key] || "");
      const control =
        type === "textarea"
          ? `<textarea rows="2" name="note" maxlength="400" placeholder="${hint}">${value}</textarea>`
          : `<input type="${type}" name="${key}" autocomplete="${key === "phone" ? "tel" : key}" placeholder="${hint}" value="${value}" maxlength="${key === "phone" ? 24 : 120}" ${key === "email" ? "" : "required"}>`;
      return `<label>${label}${control}</label>`;
    })
    .join("");
}
function validateContact(form) {
  const n = form.elements.namedItem("name"),
    p = form.elements.namedItem("phone");
  n.setCustomValidity(
    n.value.trim()
      ? ""
      : t(
          "Kirjoita nimesi.",
          "Введи имя и фамилию.",
          "Enter your name.",
          "Введіть ім’я та прізвище.",
        ),
  );
  p.setCustomValidity(
    /^\+?\d{7,15}$/.test(p.value.replace(/[\s()-]/g, ""))
      ? ""
      : t(
          "Tarkista puhelinnumero.",
          "Проверь номер телефона.",
          "Check your phone number.",
          "Перевірте номер телефону.",
        ),
  );
  return form.reportValidity();
}
$("#cartContent").addEventListener("input", (e) =>
  e.target.setCustomValidity?.(""),
);
$("#drawer").addEventListener("close", () => {
  draft = {};
  $("#cartContent").replaceChildren();
});
function drawCart() {
  if (!SHOP_ENABLED) return;
  captureContact();
  if (!count()) draft = {};
  const scroll = $("#checkout .drawer-body")?.scrollTop || 0;

  const invalid = Object.entries(cart).some(
    ([id, n]) => store && n > stock(product(id)),
  );
  const items = Object.entries(cart)
    .map(([id, n]) => {
      const p = product(id),
        bad = store && n > stock(p);
      return (
        '<div class="cartline"><div class="cart-media">' +
        media(p) +
        '</div><div class="cart-item"><b>' +
        esc(name(p)) +
        "</b><small>" +
        esc(packageLabel(p.weight)).replace(" ", "&nbsp;") +
        " · " +
        money(p.priceCents) +
        "</small>" +
        (bad
          ? '<span class="stock out">' +
            (stock(p)
              ? t(
                  "Saatavilla vain ",
                  "Доступно только ",
                  "Available only ",
                  "У наявності лише ",
                ) + stock(p)
              : t(
                  "Ei saatavilla tässä myymälässä",
                  "Нет в этом магазине",
                  "Unavailable at this store",
                  "У цьому магазині немає",
                )) +
            "</span>"
          : "") +
        '<div class="qty"><button type="button" aria-label="−" onclick="add(\'' +
        id +
        "',-1)\">−</button><span>" +
        n +
        '</span><button type="button" aria-label="+" ' +
        (n >= stock(p) ? "disabled" : "") +
        " onclick=\"add('" +
        id +
        '\')">+</button></div></div><div class="cart-price"><b>' +
        money(p.priceCents * n) +
        '</b><button type="button" class="remove" onclick="removeItem(\'' +
        id +
        "')\">" +
        t("Poista", "Удалить", "Remove", "Видалити") +
        "</button></div></div>"
      );
    })
    .join("");
  $("#cartContent").innerHTML =
    '<div class="drawer-header"><div><span class="eyebrow">BALTIC MARKET</span><h2>' +
    t("Ostoskori", "Корзина", "Your cart", "Кошик") +
    ' <small class="drawer-count">' +
    count() +
    '</small></h2></div><button class="close" type="button" aria-label="' +
    t("Sulje", "Закрыть", "Close", "Закрити") +
    '" onclick="$(\'#drawer\').close()">×</button></div>' +
    (count()
      ? '<form id="checkout" onsubmit="previewOrder(event)"><div class="drawer-body">' +
        items +
        '<div class="checkout-block"><h3>01 / ' +
        t(
          "Noutomyymälä",
          "Магазин самовывоза",
          "Pickup store",
          "Магазин для самовивозу",
        ) +
        "</h3><label>" +
        t(
          "Valitse myymälä",
          "Выберите магазин",
          "Choose a store",
          "Оберіть магазин",
        ) +
        '<select required onchange="setStore(this.value)">' +
        storeOptions() +
        "</select></label>" +
        (invalid
          ? '<p class="error">' +
            t(
              "Tarkista tuotteiden määrät valitussa myymälässä.",
              "Проверьте количество товаров для выбранного магазина.",
              "Check quantities for the selected store.",
              "Перевірте кількість товарів у вибраному магазині.",
            ) +
            "</p>"
          : "") +
        '</div><div class="checkout-block"><h3>02 / ' +
        t(
          "Yhteystiedot",
          "Контактные данные",
          "Contact details",
          "Контактні дані",
        ) +
        "</h3>" +
        contactFields() +
        '<div class="legalLinks"><button type="button" onclick="showDoc(&quot;privacy&quot;)">' +
        docs().privacy[0] +
        '</button><button type="button" onclick="showDoc(&quot;terms&quot;)">' +
        docs().terms[0] +
        '</button></div></div><div class="payment">' +
        icon("wallet") +
        "<div><b>" +
        t(
          "Maksu noudettaessa",
          "Оплата при получении",
          "Pay at pickup",
          "Оплата при отриманні",
        ) +
        "</b><small>" +
        t(
          "Ei verkkomaksua",
          "Без онлайн-оплаты",
          "No online payment",
          "Без онлайн-оплати",
        ) +
        '</small></div></div></div><div class="drawer-footer"><div class="total"><span>' +
        t("Yhteensä", "Итого", "Total", "Разом") +
        "</span><strong>" +
        money(total()) +
        '</strong></div><button type="submit" ' +
        (invalid ? "disabled" : "") +
        ">" +
        confirmLabel() +
        " →</button></div></form>"
      : '<div class="empty-cart">' +
        icon("bag") +
        "<h3>" +
        t(
          "Ostoskorisi on tyhjä",
          "Корзина пуста",
          "Your cart is empty",
          "Кошик порожній",
        ) +
        '</h3><a class="primary-link" href="#catalog" onclick="$(\'#drawer\').close()">' +
        t(
          "Tutustu tuotteisiin",
          "К каталогу",
          "Browse products",
          "До каталогу",
        ) +
        " →</a></div>");
  if ($("#checkout .drawer-body"))
    $("#checkout .drawer-body").scrollTop = scroll;
}
function previewOrder(e) {
  e.preventDefault();
  if (!validateContact(e.currentTarget)) return;
  captureContact();

  if (
    !store ||
    !count() ||
    Object.entries(cart).some(([id, n]) => n > stock(product(id)))
  )
    return;
  const el = $("#cartContent");
  el.innerHTML =
    '<div class="drawer-header"><h2>' +
    t(
      "Tilauksen esikatselu",
      "Предпросмотр заказа",
      "Order preview",
      "Перегляд замовлення",
    ) +
    '</h2><button class="close" onclick="$(\'#drawer\').close()">×</button></div><div class="drawer-body preview"><p>' +
    t(
      "Verkkotilaus ei ole vielä käytössä. Voit kysyä saatavuudesta myymälästä.",
      "Приём заказов на сайте пока закрыт. Наличие можно уточнить в магазине.",
      "Online ordering is not available yet. Contact the store to check availability.",
      "Сайт поки що не приймає замовлення. Уточніть наявність товарів у магазині.",
    ) +
    "</p>" +
    contacts() +
    '<p class="review-contact">' +
    [draft.name, draft.phone, draft.email, draft.note]
      .filter(Boolean)
      .map(esc)
      .join("<br>") +
    "</p><p><b>" +
    esc(store) +
    "</b><br>" +
    esc(locations.find((l) => l[0] === store)?.[1] || "") +
    "</p>" +
    Object.entries(cart)
      .map(([id, n]) => "<p>" + n + " × " + esc(name(product(id))) + "</p>")
      .join("") +
    "<h3>" +
    money(total()) +
    '</h3><button onclick="drawCart()">' +
    t(
      "Takaisin ostoskoriin",
      "Назад в корзину",
      "Back to cart",
      "Назад до кошика",
    ) +
    "</button></div>";
}
function observe() {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  )
    return;
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("shown");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(".reveal .product, .reveal .category-tile")
    .forEach((el) => {
      el.style.setProperty(
        "--order",
        Array.from(el.parentElement.children).indexOf(el) % 4,
      );
    });
  document.querySelectorAll(".reveal").forEach((el) => {
    el.classList.add("motion-ready");
    io.observe(el);
  });
}
function render(scroll = false) {
  document.documentElement.lang = lang === "UA" ? "uk" : lang.toLowerCase();
  $("#lang").setAttribute("aria-label", t("Kieli", "Язык", "Language", "Мова"));
  $("#nav").setAttribute(
    "aria-label",
    t("Navigointi", "Навигация", "Navigation", "Навігація"),
  );
  for (const el of [$("#cartBtn"), $("#drawer")])
    el.setAttribute("aria-label", t("Ostoskori", "Корзина", "Cart", "Кошик"));
  $(".top a").textContent =
    "Baltic Market · " + t("Suomi", "Финляндия", "Finland", "Фінляндія") + " →";
  $("#lang").value = lang;
  let route = location.hash.slice(1) || "home";
  if (!SHOP_ENABLED && route === "how") route = "locations";
  if (route === "new") {
    if (cat !== NEW_ITEMS) query = "";
    cat = NEW_ITEMS;
    route = "catalog";
  } else if (route === "catalog" && cat === NEW_ITEMS) cat = -1;
  $("#nav").innerHTML = [
    ["home", t("Etusivu", "Главная", "Home", "Головна")],
    ["catalog", t("Tuotteet", "Каталог", "Products", "Каталог")],
    ["about", aboutTitle()],
  ]
    .map(
      ([r, n]) =>
        "<a " +
        (route === r ? 'aria-current="page"' : "") +
        ' href="#' +
        r +
        '" ' +
        (r === "catalog" ? 'onclick="cat=-1"' : "") +
        ">" +
        n +
        "</a>",
    )
    .join("");
  $("#pickup-label").textContent = !SHOP_ENABLED
    ? t(
        "Avoinna joka päivä",
        "Работаем каждый день",
        "Open every day",
        "Працюємо щодня",
      )
    : t(
        "Nouto myymälästä · maksu paikan päällä",
        "Самовывоз · оплата на месте",
        "Store pickup · pay on collection",
        "Самовивіз · оплата на місці",
      );
  document.title =
    ({
      catalog: t("Tuotteet", "Каталог", "Products", "Каталог"),
      about: aboutTitle(),
      locations: shopTitle(),
      how: stepsTitle(),
    }[route] || "Baltic Market") +
    (route === "catalog" ||
    route === "about" ||
    route === "locations" ||
    route === "how"
      ? " · Baltic Market"
      : "");
  $("#main").innerHTML =
    route === "catalog"
      ? catalog()
      : route.startsWith("product/")
        ? detail(product(route.split("/")[1]))
        : home();
  if (!SHOP_ENABLED) {
    $("#city").innerHTML = icon("pin") + "<span>" + shopTitle() + "</span>";
    $("#city").onclick = () =>
      location.hash === "#locations"
        ? jump("locations")
        : (location.hash = "locations");
  } else {
    $("#city").setAttribute("aria-label", chooseTitle() + " " + store);
    $("#city").innerHTML =
      art(8) + "<span>" + (store || chooseTitle()) + "</span>";
  }
  $("#footer").innerHTML = footer();
  if ($("#sort")) $("#sort").value = sort;
  filter();
  persist();
  drawCart();
  observe();
  startSteps();
  setupBag(route === "home");
  updateHours();
  if (
    (scroll || !didRender) &&
    ["about", "locations", "how", "stores", "offers", "picks"].includes(route)
  ) {
    requestAnimationFrame(() => jump(route === "stores" ? "locations" : route));
  } else if (scroll) window.scrollTo(0, 0);
  didRender = true;
  const active = $(".categories .active");
  if (active && cat !== NEW_ITEMS)
    active.parentNode.scrollLeft =
      active.offsetLeft - active.parentNode.offsetLeft - 10;
}
function cleanLogo() {
  const img = $(".brand img");
  const apply = () => {
    try {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < data.data.length; i += 4) {
        const r = data.data[i],
          g = data.data[i + 1],
          b = data.data[i + 2];
        const strength = Math.max(0, Math.min(1, (225 - r) / 185));
        data.data[i] = 5;
        data.data[i + 1] = 70;
        data.data[i + 2] = 130;
        data.data[i + 3] = Math.round(255 * strength);
      }
      ctx.putImageData(data, 0, 0);
      img.src = c.toDataURL("image/png");
      img.classList.add("clean-logo");
    } catch {}
  };
  if (img.complete && img.naturalWidth) apply();
  else img.addEventListener("load", apply, { once: true });
}
$("#lang").onchange = (e) => {
  lang = e.target.value;
  localStorage.lang = lang;
  render(false);
};
$("#cartBtn").onclick = () => {
  if (!SHOP_ENABLED) return;
  drawCart();
  $("#drawer").showModal();
};
$("#drawer").addEventListener("click", (e) => {
  if (e.target === $("#drawer")) $("#drawer").close();
});

window.addEventListener("hashchange", () => {
  render(true);
});
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.closest("nav,footer,.hero,.sectionHead") && a.hash === "#catalog") {
    cat = -1;
    query = "";
  }
  if (a.hash === location.hash) {
    e.preventDefault();
    render(true);
  }
});

/*MIT License

Copyright (c) 2020-2026 Paweł Kuna

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const icons = [
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M8 6h8v-2a1 1 0 0 0 -1 -1h-6a1 1 0 0 0 -1 1v2" />\n  <path d="M16 6l1.094 1.759a6 6 0 0 1 .906 3.17v8.071a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-8.071a6 6 0 0 1 .906 -3.17l1.094 -1.759" />\n  <path d="M10 16a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />\n  <path d="M10 10h4" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M13.62 8.382l1.966 -1.967a2 2 0 1 1 3.414 -1.415a2 2 0 1 1 -1.413 3.414l-1.82 1.821" />\n  <path d="M5.904 18.596c2.733 2.734 5.9 4 7.07 2.829c1.172 -1.172 -.094 -4.338 -2.828 -7.071c-2.733 -2.734 -5.9 -4 -7.07 -2.829c-1.172 1.172 .094 4.338 2.828 7.071" />\n  <path d="M7.5 16l1 1" />\n  <path d="M12.975 21.425c3.905 -3.906 4.855 -9.288 2.121 -12.021c-2.733 -2.734 -8.115 -1.784 -12.02 2.121" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M16.69 7.44a6.973 6.973 0 0 0 -1.69 4.56c0 1.747 .64 3.345 1.699 4.571" />\n  <path d="M2 9.504c7.715 8.647 14.75 10.265 20 2.498c-5.25 -7.761 -12.285 -6.142 -20 2.504" />\n  <path d="M18 11v.01" />\n  <path d="M11.5 10.5c-.667 1 -.667 2 0 3" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M5.532 5.532a2.53 2.53 0 0 1 2.56 -.623a2.532 2.532 0 0 1 4.604 -.717q .146 -.24 .356 -.45a2.532 2.532 0 0 1 4.318 1.637a2.53 2.53 0 0 1 2.844 .511l.358 .358c1.384 1.385 -.7 5.713 -4.655 9.669c-3.956 3.955 -8.284 6.04 -9.669 4.655l-.358 -.358l-.114 -.122a2.53 2.53 0 0 1 -.398 -2.724a2.532 2.532 0 0 1 -1.186 -4.675a2.532 2.532 0 0 1 .718 -4.603a2.53 2.53 0 0 1 .622 -2.558" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M12.014 21.514v-3.75" />\n  <path d="M5.93 9.504l-.43 1.604c-.712 2.659 .866 5.391 3.524 6.105c.997 .268 1.993 .535 2.99 .801v-3.44c-.164 -2.105 -1.637 -3.879 -3.676 -4.426l-2.408 -.644" />\n  <path d="M13.744 11.164c.454 -.454 .815 -.994 1.061 -1.587c.246 -.594 .372 -1.23 .372 -1.873c0 -.643 -.126 -1.279 -.372 -1.872c-.246 -.594 -.606 -1.133 -1.061 -1.588l-1.73 -1.73l-1.73 1.73c-.454 .454 -.815 .994 -1.06 1.588c-.246 .594 -.372 1.23 -.373 1.872c0 .643 .127 1.279 .373 1.873c.246 .594 .606 1.133 1.06 1.587" />\n  <path d="M18.099 9.504l.43 1.604c.712 2.659 -.866 5.391 -3.525 6.105c-.997 .268 -1.994 .535 -2.99 .801v-3.44c.164 -2.105 1.637 -3.879 3.677 -4.426l2.408 -.644" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M7.05 11.293l4.243 -4.243a2 2 0 0 1 2.828 0l2.829 2.83a2 2 0 0 1 0 2.828l-4.243 4.243a2 2 0 0 1 -2.828 0l-2.829 -2.831a2 2 0 0 1 0 -2.828" />\n  <path d="M16.243 9.172l3.086 -.772a1.5 1.5 0 0 0 .697 -2.516l-2.216 -2.217a1.5 1.5 0 0 0 -2.44 .47l-1.248 2.913" />\n  <path d="M9.172 16.243l-.772 3.086a1.5 1.5 0 0 1 -2.516 .697l-2.217 -2.216a1.5 1.5 0 0 1 .47 -2.44l2.913 -1.248" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M10 5h4v-2a1 1 0 0 0 -1 -1h-2a1 1 0 0 0 -1 1v2" />\n  <path d="M14 3.5c0 1.626 .507 3.212 1.45 4.537l.05 .07a8.093 8.093 0 0 1 1.5 4.694v6.199a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2v-6.2c0 -1.682 .524 -3.322 1.5 -4.693l.05 -.07a7.823 7.823 0 0 0 1.45 -4.537" />\n  <path d="M7 14.803a2.4 2.4 0 0 0 1 -.803a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 1 -.805" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M14 10h-2.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-2.5" />\n  <path d="M12 9v1" />\n  <path d="M12 16v1" />\n  <path d="M17 4v1.882c0 .685 .387 1.312 1 1.618s1 .933 1 1.618v8.882a3 3 0 0 1 -3 3h-8a3 3 0 0 1 -3 -3v-8.882c0 -.685 .387 -1.312 1 -1.618s1 -.933 1 -1.618v-1.882" />\n  <path d="M6 4h12l-12 0" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />\n  <path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M10 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />\n  <path d="M5.001 8h13.999a2 2 0 0 1 1.977 2.304l-1.255 7.152a3 3 0 0 1 -2.966 2.544h-9.512a3 3 0 0 1 -2.965 -2.544l-1.255 -7.152a2 2 0 0 1 1.977 -2.304" />\n  <path d="M17 10l-2 -6" />\n  <path d="M7 10l2 -6" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M3 21l18 0" />\n  <path d="M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" />\n  <path d="M5 21l0 -10.15" />\n  <path d="M19 21l0 -10.15" />\n  <path d="M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" />\n  <path d="M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2" />\n  <path d="M9 14l2 2l4 -4" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M8 9h8" />\n  <path d="M8 13h6" />\n  <path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12" />\n',
  '  <path stroke="none" d="M0 0h24v24H0z" fill="none" />\n  <path d="M8 9h8" />\n  <path d="M8 13h6" />\n  <path d="M10.99 19.206l-2.99 1.794v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v6" />\n  <path d="M15 19l2 2l4 -4" />\n',
];
function art(i) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>`;
}
const aboutTitle = () => t("Meistä", "О нас", "About us", "Про нас");
const shopTitle = () => t("Myymälät", "Магазины", "Stores", "Магазини");
const chooseTitle = () =>
  t("Valitse myymälä", "Выбрать магазин", "Choose a store", "Обрати магазин");
const stepsTitle = () =>
  t("Näin tilaat", "Как заказать", "How to order", "Як замовити");
const reduceMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
function confirmLabel() {
  return t(
    "Tarkista tilaus",
    "Проверить заказ",
    "Review order",
    "Перевірити замовлення",
  );
}
function about() {
  if (!SHOP_ENABLED)
    return `<section class="section" id="about"><div class="story"><div><span class="eyebrow">${aboutTitle()}</span><h2>${t("Pala Baltiaa lähelläsi", "Балтия рядом", "A taste of the Baltics", "Балтія поруч")}</h2></div><p>${t(
      "Baltic Marketista löydät Baltian ja muun Euroopan ruokia aamiaisesta iltateelle. Valikoimassa on esimerkiksi rahkaa, kefiiriä, pelmenejä ja makeisia. Valikoima vaihtelee myymälöittäin.",
      "В Baltic Market мы собрали продукты из Балтии и других стран Европы — от творога и кефира к завтраку до пельменей на ужин и сладостей к чаю. Ассортимент зависит от магазина.",
      "At Baltic Market you’ll find food from the Baltics and across Europe, from kefir for breakfast to dumplings for dinner and sweets for tea. The selection varies by store.",
      "У Baltic Market ми зібрали продукти з країн Балтії та решти Європи — від кисломолочного сиру й кефіру до сніданку до пельменів на вечерю та солодощів до чаю. Асортимент залежить від магазину.",
    )}</p></div></section><section class="section" id="locations">${heading(shopTitle())}${hoursPanel()}${locationsMap()}</section>`;

  const steps = [
    [
      t(
        "Valitse tuotteet",
        "Выбери товары",
        "Choose your items",
        "Оберіть товари",
      ),
      t(
        "Valitse noutomyymälä ja lisää haluamasi tuotteet ostoskoriin.",
        "Выбери магазин для самовывоза и добавь товары в корзину.",
        "Choose a pickup store and add items to your basket.",
        "Оберіть магазин для самовивозу та додайте товари до кошика.",
      ),
    ],
    [
      confirmLabel(),
      t(
        "Tarkista ostoskorissa tuotteet, noutopaikka ja puhelinnumero. Paina ”" +
          confirmLabel() +
          "”.",
        "Проверь в корзине товары, магазин и номер телефона. Нажми «" +
          confirmLabel() +
          "».",
        "Check the items, pickup store and phone number in your basket. Tap “" +
          confirmLabel() +
          "”.",
        "Перевірте товари, магазин і номер телефону в кошику. Натисніть «" +
          confirmLabel() +
          "».",
      ),
    ],
    [
      t(
        "Tilaus vastaanotettu",
        "Заказ принят",
        "Order received",
        "Замовлення прийнято",
      ),
      t(
        "Saat tekstiviestin, kun myymälä on vastaanottanut tilauksesi. Odota vielä noutoviestiä.",
        "Первое SMS подтвердит, что магазин получил заказ. Дождись второго сообщения.",
        "The first text confirms the store has received your order. Wait for the pickup message.",
        "Перше SMS підтвердить, що магазин отримав замовлення. Дочекайтеся другого повідомлення.",
      ),
    ],
    [
      t(
        "Valmis noudettavaksi",
        "Заказ готов",
        "Ready for pickup",
        "Замовлення готове",
      ),
      t(
        "Saat toisen tekstiviestin, kun ostoksesi on kerätty. Nyt voit lähteä myymälään.",
        "Когда заказ соберут, придёт второе SMS. Теперь можно ехать в магазин.",
        "A second text will tell you when your order is packed. You can now head to the store.",
        "Коли замовлення зберуть, ви отримаєте друге SMS. Тепер можна їхати до магазину.",
      ),
    ],
    [
      t(
        "Nouda ja maksa",
        "Забери и оплати",
        "Pick up and pay",
        "Заберіть і оплатіть",
      ),
      t(
        "Nouda tilauksesi valitsemastasi myymälästä ja maksa kassalla.",
        "Забери заказ в выбранном магазине и оплати на кассе.",
        "Collect your order at your chosen store and pay at the checkout.",
        "Заберіть замовлення у вибраному магазині та оплатіть його на касі.",
      ),
    ],
  ];
  return `<section class="section" id="about"><div class="story"><div><span class="eyebrow">${aboutTitle()}</span><h2>${t("Pala Baltiaa lähelläsi", "Балтия рядом", "A taste of the Baltics", "Балтія поруч")}</h2></div><p>${t("Baltic Market tuo Baltian ja muun Euroopan makuja viiteen kaupunkiin Suomessa. Meiltä löydät niin aamupöydän rahkat ja kefiirit kuin juhlapöydän kalat ja makeiset. Tutustu valikoimaan ja valitse oma noutomyymäläsi.", "В пяти городах Финляндии мы собрали продукты из Балтии и других стран Европы. Здесь можно найти творог к завтраку, пельмени на ужин и любимые сладости к чаю. Выбери ближайший магазин и посмотри, что есть на полках.", "Baltic Market brings flavours from the Baltics and across Europe to five cities in Finland. From curd cheese for breakfast to dumplings for dinner and sweets for tea, explore the range at your nearest store.", "У магазинах Baltic Market у п’яти містах Фінляндії ми зібрали продукти з країн Балтії та решти Європи. Тут ви знайдете кисломолочний сир до сніданку, пельмені на вечерю та улюблені солодощі до чаю. Оберіть найближчий магазин і перегляньте асортимент.")}</p></div>
<div id="how"><h2>${stepsTitle()}</h2><ol class="steps">${steps.map(([title, desc], i) => `<li style="--step:${i}"><span>${art([9, 11, 12, 13, 10][i])}<b>${i + 1}</b></span><h3>${title}</h3><p>${desc}</p></li>`).join("")}</ol></div></section>
<section class="section" id="locations">${heading(shopTitle(), '<button class="pick" onclick="pick()">' + (store || chooseTitle()) + " ↓</button>")}${hoursPanel()}${locationsMap()}</section>`;
}
function startSteps() {
  const el = $(".steps");
  if (!el || reduceMotion() || !window.IntersectionObserver) return;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add("play");
        io.disconnect();
      }
    },
    { threshold: 0.15 },
  );
  io.observe(el);
}
function panel(title, content) {
  const d = $("#sheet");
  d.innerHTML = `<div class="drawer-header"><h2 id="sheetTitle">${title}</h2><button class="close" aria-label="${t("Sulje", "Закрыть", "Close", "Закрити")}" onclick="this.closest('dialog').close()">×</button></div><div class="sheetBody">${content}</div>`;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
function pick(id) {
  if (!SHOP_ENABLED) return;
  const p = product(id);
  panel(
    chooseTitle(),
    `<p>${p ? esc(name(p)) : t("Valinta suodattaa saatavuuden myymälän mukaan.", "Наличие будет показано для выбранного магазина.", "See availability at your chosen store.", "Ви побачите, які товари є у вибраному магазині.")}</p>${locations.map(([c, a], i) => `<button class="choice" ${p?.stock?.[c] === 0 ? "disabled" : ""} onclick="choose(${i},'${id || ""}')"><span>${c}<small>${a}</small></span>${p?.stock?.[c] === 0 ? t("Loppu", "Нет в наличии", "Sold out", "Немає в наявності") : store === c ? "✓" : "→"}</button>`).join("")}`,
  );
}
function choose(i, id) {
  $("#sheet").close();
  setStore(locations[i][0]);
  if (id) add(id);
  else toast(store + " ✓");
  if (Object.entries(cart).some(([k, n]) => n > stock(product(k))))
    $("#cartBtn").click();
}
function adjust(p) {
  if (!cart[p.id]) return "";
  return `<div class="qty inline"><button aria-label="− ${esc(name(p))}" onclick="add('${p.id}',-1)">−</button><span aria-live="polite">${cart[p.id]}</span><button aria-label="+ ${esc(name(p))}" onclick="add('${p.id}')" ${cart[p.id] >= stock(p) ? "disabled" : ""}>+</button></div>`;
}
function refreshQty(id) {
  document.querySelectorAll('[data-qty="' + id + '"]').forEach((el) => {
    el.innerHTML = adjust(product(id));
  });
}
function normalize(s) {
  return s
    .trim()
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[’ʼ']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ");
}
const aliases = {
  condensed: "сгущенка сгущенки tiivistemaito згущенка згущонка",
  curd: "творожок tvorog творог сир домашній",
  pelmeni: "пельмешки pelmenit",
  buckwheat: "гречка гречневая",
  sourcream: "сметанка smetana",
  doctor: "докторская колбаса",
  herring: "селедка сельдь оселедець",
  kvass: "квас kvas",
  vareniki: "вареники",
  blini: "блинчики млинці",
};
function matches(p) {
  const words = normalize(
    [...Object.values(p.name), aliases[p.id] || ""].join(" "),
  );
  return normalize(query)
    .split(" ")
    .every((w) => words.includes(w));
}
function resultText(n) {
  return (
    n +
    " " +
    t(
      n === 1 ? "tuote" : "tuotetta",
      n % 100 >= 11 && n % 100 <= 14
        ? "товаров"
        : n % 10 === 1
          ? "товар"
          : n % 10 >= 2 && n % 10 <= 4
            ? "товара"
            : "товаров",
      n === 1 ? "product" : "products",
      { one: "товар", few: "товари", many: "товарів", other: "товару" }[
        new Intl.PluralRules("uk").select(n)
      ],
    )
  );
}
function switchCat(i) {
  cat = i;
  if (location.hash === "#new" || i === NEW_ITEMS)
    history.replaceState(null, "", i === NEW_ITEMS ? "#new" : "#catalog");
  document.querySelectorAll(".categories button").forEach((el) => {
    el.classList.toggle("active", Number(el.dataset.cat) === i);
    el.setAttribute("aria-pressed", Number(el.dataset.cat) === i);
  });
  filter();
  if (!reduceMotion())
    $("#results").animate(
      [
        { opacity: 0.55, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 190 },
    );
}
function jump(hash) {
  const el = document.getElementById(hash);
  if (el)
    el.scrollIntoView({ behavior: reduceMotion() ? "instant" : "smooth" });
}
function docs() {
  const pages = {
    faq: [
      t("Usein kysyttyä", "Частые вопросы", "FAQ", "Поширені запитання"),
      [
        [
          t(
            "Onko kotiinkuljetusta?",
            "Есть доставка?",
            "Do you deliver?",
            "Чи є доставка?",
          ),
          t(
            "Vain nouto myymälästä. Maksu tapahtuu noudettaessa.",
            "Только самовывоз с оплатой в магазине.",
            "Pickup only. Pay at the store.",
            "Доступний лише самовивіз з оплатою в магазині.",
          ),
        ],
        [
          t(
            "Voinko vaihtaa myymälää?",
            "Можно сменить магазин?",
            "Can I switch stores?",
            "Чи можна змінити магазин?",
          ),
          t(
            "Kyllä. Valitse uusi myymälä ylävalikosta. Tarkista sen jälkeen tuotteiden saatavuus ostoskorissa.",
            "Да, нажми на город в шапке сайта. Проверь наличие в корзине после смены магазина.",
            "Yes. Select the city in the header and check your basket for availability.",
            "Так, натисніть назву міста вгорі сторінки. Після зміни магазину перевірте наявність товарів у кошику.",
          ),
        ],
        [
          t(
            "Milloin tilaus on valmis?",
            "Когда забирать заказ?",
            "When can I collect?",
            "Коли можна забрати замовлення?",
          ),
          t(
            "Ensimmäinen tekstiviesti vahvistaa tilauksen vastaanoton. Lähde myymälään vasta toisen viestin jälkeen.",
            "Первое SMS подтверждает получение заказа. Приезжай после второго SMS о готовности.",
            "The first text confirms receipt. Come to the store after the second text says your order is ready.",
            "Перше SMS підтверджує отримання замовлення. Приїжджайте після другого SMS про готовність.",
          ),
        ],
      ],
    ],
    terms: [
      t(
        "Tilaus- ja noutoehdot",
        "Заказ и самовывоз",
        "Order and pickup terms",
        "Замовлення та самовивіз",
      ),
      [
        [
          t(
            "Tilauksen tarkistus",
            "Проверка заказа",
            "Order review",
            "Перевірка замовлення",
          ),
          t(
            "Voit tarkistaa ostoskorin ja yhteystiedot ennen asiointia. Verkkotilaus ei ole vielä käytössä. Tarkista hinnat ja saatavuus myymälästä.",
            "На сайте можно проверить корзину и контактные данные. Приём онлайн-заказов пока закрыт. Уточните цены и наличие в магазине.",
            "Review your basket and contact details here. Online ordering is not available yet. Check prices and availability with the store.",
            "На сайті можна перевірити кошик і контактні дані. Онлайн-замовлення поки що недоступні. Ціни й наявність уточнюйте в магазині.",
          ),
        ],
        [
          t(
            "Nouto ja maksu",
            "Получение и оплата",
            "Pickup and payment",
            "Отримання та оплата",
          ),
          t(
            "Tuotteet noudetaan valitusta myymälästä ja maksetaan kassalla. Verkkomaksua ei ole.",
            "Заказ забирают в выбранном магазине и оплачивают на кассе. Онлайн-оплаты нет.",
            "Pay at the store when you collect your order. There is no online payment.",
            "Заберіть замовлення у вибраному магазині й оплатіть його на касі. Онлайн-оплати немає.",
          ),
        ],
        [
          t(
            "Peruuttaminen ja reklamaatiot",
            "Отмена и претензии",
            "Cancellation and complaints",
            "Скасування та скарги",
          ),
          t(
            "Voit muokata ostoskoria tai tyhjentää sen. Ota myymäläostokseen liittyvissä asioissa yhteyttä ostopaikkaan.",
            "Корзину можно изменить или очистить. По вопросам покупки обратитесь в магазин, где она сделана.",
            "You can edit or clear your basket. For an in-store purchase, contact the store where you bought the product.",
            "Ви можете змінити вміст кошика або очистити його. З питань щодо покупки зверніться до магазину, де ви її зробили.",
          ),
        ],
      ],
    ],
    privacy: [
      t(
        "Tietosuojaseloste",
        "Конфиденциальность",
        "Privacy notice",
        "Політика конфіденційності",
      ),
      [
        [
          t("Yritys", "Компания", "Company", "Компанія"),
          company + " · Baltic Market",
        ],
        [
          t(
            "Yhteystiedot ja ostoskori",
            "Контакты и корзина",
            "Contact details and basket",
            "Контактні дані та кошик",
          ),
          t(
            "Yhteystiedot ja lisätiedot näkyvät vain selaimessasi. Niitä ei lähetetä myymälään. Sivusto tyhjentää lomakkeen, kun suljet ostoskorin. Ostoskori, kieli ja myymälä säilyvät laitteellasi, kunnes poistat ne.",
            "Контакты и комментарий видны только в браузере и не отправляются в магазин. При закрытии корзины сайт очищает форму. Корзина, язык и магазин хранятся на устройстве до удаления.",
            "Contact details and notes stay in your browser and are not sent to the store. The site clears the form when you close the basket. Your basket, language and store remain on this device until cleared.",
            "Контактні дані й коментар залишаються у вашому браузері та не надсилаються до магазину. Коли ви закриваєте кошик, сайт очищає форму. Вміст кошика, мова й вибраний магазин зберігаються на пристрої до видалення.",
          ),
        ],
        [
          t("Verkkopalvelu", "Хостинг", "Hosting", "Хостинг"),
          t(
            "GitHub Pages tallentaa kävijän IP-osoitteen tietoturvaa varten. Google Maps avautuu vain reittilinkistä.",
            "GitHub Pages регистрирует IP-адрес для безопасности. Google Maps открывается только по ссылке маршрута.",
            "GitHub Pages logs IP addresses for security. Google Maps opens only if you follow a directions link.",
            "GitHub Pages реєструє IP-адресу з міркувань безпеки. Карти Google відкриваються лише за посиланням на маршрут.",
          ) +
            ' <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub Privacy →</a>',
        ],
        [
          t("Oikeutesi", "Твои права", "Your rights", "Ваші права"),
          t(
            "Voit poistaa paikalliset tiedot alta. GitHubin käsittelemistä tiedoista voit kysyä GitHubilta. Voit tehdä valituksen tietosuojavaltuutetulle.",
            "Локальные данные можно удалить ниже. По поводу данных GitHub обратись в GitHub. Жалобу можно подать уполномоченному по защите данных.",
            "Clear local data below. Contact GitHub about data it processes. You can lodge a complaint with the Finnish Data Protection Ombudsman.",
            "Локальні дані можна видалити нижче. Щодо даних, які обробляє GitHub, звертайтеся до GitHub. Ви можете подати скаргу уповноваженому із захисту даних Фінляндії.",
          ) +
            ' <a href="https://tietosuoja.fi/" target="_blank" rel="noopener noreferrer">Tietosuoja.fi →</a>',
        ],
      ],
    ],
    storage: [
      t(
        "Evästeet ja tallennus",
        "Cookies и хранение данных",
        "Cookies and storage",
        "Файли cookie та зберігання даних",
      ),
      [
        [
          t("localStorage", "localStorage", "localStorage", "localStorage"),
          t(
            "Sivusto tallentaa selaimeesi vain kielen (lang), noutopaikan (bmStore) ja ostoskorin (bmCartV2). Emme käytä mainos- tai analytiikkaevästeitä. Tyhjennys poistaa myös ostoskorin.",
            "Сайт сохраняет язык (lang), магазин (bmStore) и корзину (bmCartV2). Рекламных и аналитических cookies нет. Очистка удалит и корзину.",
            "The site stores language (lang), pickup location (bmStore) and basket (bmCartV2) in your browser. No advertising or analytics cookies. Clearing this data empties your basket too.",
            "Сайт зберігає у браузері мову (lang), магазин (bmStore) та кошик (bmCartV2). Ми не використовуємо рекламні чи аналітичні файли cookie. Очищення даних також видалить вміст кошика.",
          ),
        ],
      ],
    ],
  };
  if (!SHOP_ENABLED) {
    delete pages.terms;
    const how = t(
      "Miten tarkistan saatavuuden?",
      "Как узнать, есть ли товар?",
      "How do I check availability?",
      "Як уточнити наявність?",
    );
    const reply = t(
      `Valitse ”${askLabel()}” ja myymälä. Lähetä kysymys WhatsAppissa tai soita numeroon ${phoneNumber}.`,
      `Нажмите «${askLabel()}», выберите город и отправьте вопрос в WhatsApp или позвоните по номеру ${phoneNumber}.`,
      `Select “${askLabel()}”, choose a store and send your question on WhatsApp or call ${phoneNumber}.`,
      `Натисніть «${askLabel()}», оберіть місто й надішліть запит у WhatsApp або зателефонуйте за номером ${phoneNumber}.`,
    );
    pages.faq[1] = [
      [how, reply],
      [shopTitle(), locations.map(([c, a]) => c + " · " + a).join("<br>")],
    ];
    pages.privacy[1][1] = [
      t("Yhteydenotot", "Обращения", "Contact", "Звернення"),
      t(
        "WhatsApp avautuu ulkoisesta linkistä. Lähetät viestin itse sovelluksessa.",
        "WhatsApp открывается по внешней ссылке. Вы сами отправляете сообщение в приложении.",
        "WhatsApp opens via an external link. You send the message yourself in the app.",
        "WhatsApp відкривається за зовнішнім посиланням. Ви самі надсилаєте повідомлення в застосунку.",
      ) +
        " " +
        phoneNumber,
    ];
    pages.storage[1][0][1] = t(
      "Selain muistaa kielivalintasi (lang).",
      "Браузер запоминает выбранный язык (lang).",
      "Your browser remembers your language (lang).",
      "Браузер запам’ятовує вибрану мову (lang).",
    );
    pages.privacy[1].push(pages.storage[1][0]);
  }
  return pages;
}
const resetLabel = () =>
  t(
    "Poista asetukset",
    "Сбросить настройки",
    "Clear settings",
    "Скинути налаштування",
  );
function showDoc(k) {
  const [title, entries] = docs()[k];
  panel(
    title,
    entries.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join("") +
      (["privacy", "storage"].includes(k)
        ? `<button onclick="clearData()">${!SHOP_ENABLED ? resetLabel() : t("Poista ostoskori ja asetukset", "Очистить корзину и настройки", "Clear basket and settings", "Очистити кошик і налаштування")}</button>`
        : ""),
  );
}
function clearData() {
  if (
    !confirm(
      !SHOP_ENABLED
        ? resetLabel() + "?"
        : t(
            "Tyhjennetäänkö ostoskori ja asetukset?",
            "Удалить корзину и настройки?",
            "Clear basket and settings?",
            "Видалити вміст кошика й налаштування?",
          ),
    )
  )
    return;
  (SHOP_ENABLED ? ["lang", "bmStore", "bmCartV2"] : ["lang"]).forEach((k) =>
    localStorage.removeItem(k),
  );
  location.reload();
}
function footer() {
  const d = docs();
  return `<div><b>BALTIC MARKET <span class="company">· ${company}</span></b><p>${!SHOP_ENABLED ? locations.map(([c]) => c).join(" · ") : t("Viisi myymälää Suomessa", "Пять магазинов в Финляндии", "Five stores in Finland", "П’ять магазинів у Фінляндії")}</p><a href="#locations">${t("Myymälät ja yhteystiedot", "Магазины и контакты", "Stores and contacts", "Магазини та контакти")} →</a>${contacts()}</div>
<div><strong>${t("Asiointi", "Покупателям", "Shopping", "Покупцям")}</strong><a href="#catalog">${t("Tuotteet", "Каталог", "Products", "Каталог")}</a><a href="#about">${aboutTitle()}</a>${SHOP_ENABLED ? `<a href="#how">${stepsTitle()}</a>` : `<a href="#offers">${newTitle()}</a>`}</div>
<div><strong>${t("Tietoa", "Информация", "Information", "Інформація")}</strong>${Object.keys(
    d,
  )
    .map((k) => `<button onclick="showDoc('${k}')">${d[k][0]}</button>`)
    .join("")}</div>`;
}

const phoneNumber = "+358 41 491 9681";
function contacts() {
  const digits = phoneNumber.replace(/\D/g, "");
  return `<div class="store-links"><a href="tel:+${digits}">${phoneNumber}</a><a href="https://wa.me/${digits}" target="_blank" rel="noopener noreferrer">WhatsApp →</a></div>`;
}
const helsinkiClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Helsinki",
  weekday: "short",
  hour: "2-digit",
  hourCycle: "h23",
});
function hoursNow(date = new Date()) {
  const { weekday, hour } = Object.fromEntries(
    helsinkiClock.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  const group = weekday === "Sun" ? 2 : weekday === "Sat" ? 1 : 0;
  const open =
    Number(hour) >= (group === 0 ? 10 : 11) &&
    Number(hour) < (group === 2 ? 18 : 19);
  return { group, open };
}
function updateHours() {
  const status = $("#openNow");
  if (!status) return;
  const { group, open } = hoursNow();
  status.classList.toggle("open", open);
  status.textContent = open
    ? t("Avoinna nyt", "Открыто", "Open now", "Відчинено")
    : t("Suljettu", "Закрыто", "Closed", "Зачинено");
  document
    .querySelectorAll(".schedule li")
    .forEach((el, i) => el.classList.toggle("today", i === group));
}
function hoursPanel() {
  const labels = t(
    ["Ma–pe", "La", "Su"],
    ["Пн–пт", "Сб", "Вс"],
    ["Mon–Fri", "Sat", "Sun"],
    ["Пн–пт", "Сб", "Нд"],
  );
  const times = ["10:00–19:00", "11:00–19:00", "11:00–18:00"];
  return `<div class="store-info"><div><h3>${t("Kaikki myymälät", "Все магазины", "All stores", "Усі магазини")} <span id="openNow"></span></h3>${contacts()}</div>
 <ul class="schedule">${labels.map((day, i) => `<li><span>${day}</span>${lang === "FI" ? times[i].replaceAll(":", ".") : times[i]}</li>`).join("")}</ul></div>`;
}
setInterval(updateHours, 15000);
document.addEventListener("visibilitychange", updateHours);

let didRender = false;
cleanLogo();
render();
function weekly() {
  const picks = homeSelection.weekly.map(product).filter(Boolean);
  return (
    heading(
      t("Viikon poiminnat", "Выбор недели", "This week’s picks", "Вибір тижня"),
    ) +
    '<div class="grid">' +
    picks.map(card).join("") +
    "</div>"
  );
}

const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
document.addEventListener("pointermove", (event) => {
  if (!finePointer.matches || reduceMotion()) return;
  const target = event.target.closest(
    ".product-media:has(img), .detail-media:has(img)",
  );
  if (!target) return;
  const box = target.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  target.style.setProperty("--tilt-x", (-y * 7).toFixed(2) + "deg");
  target.style.setProperty("--tilt-y", (x * 7).toFixed(2) + "deg");
});
