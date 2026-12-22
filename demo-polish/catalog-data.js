// Demonstration data ONLY. Replace with confirmed product information before launch.
// Fields: id | category | Finnish | Russian | English | Ukrainian | package | EUR
const DEMO_ROWS = `condensed|0|Makeutettu kondensoitu maito|Сгущённое молоко|Sweetened condensed milk|Згущене молоко|380 g|2.99
kefir|0|Kefiiri|Кефир|Kefir|Кефір|1 l|2.49
curd|0|Rahka|Творог|Curd cheese|Кисломолочний сир|250 g|2.89
sourcream|0|Smetana|Сметана|Sour cream|Сметана|400 g|3.39
cheese|0|Juustoviipaleet|Сыр|Sliced cheese|Сир скибочками|300 g|4.29
curdbar|0|Suklaakuorrutettu rahkapatukka|Глазированный сырок|Chocolate curd bar|Глазурований сирок|45 g|0.89
doctor|1|Doktorskaja-makkara|Докторская колбаса|Doktorskaya sausage|Ковбаса «Лікарська»|500 g|5.49
ham|1|Savukinkku|Копчёная ветчина|Smoked ham|Копчена шинка|300 g|5.99
salami|1|Salami|Салями|Salami|Салямі|250 g|4.59
frankfurter|1|Nakit|Сосиски|Frankfurters|Сосиски|400 g|4.29
bacon|1|Pekoni|Бекон|Bacon|Бекон|200 g|3.89
pate|1|Maksapasteija|Печёночный паштет|Liver pâté|Печінковий паштет|200 g|2.59
herring|2|Sillifilee|Филе сельди|Herring fillets|Філе оселедця|250 g|3.79
sprats|2|Savustetut kilohailit|Шпроты|Smoked sprats|Шпроти|160 g|2.89
mackerel|2|Savumakrilli|Копчёная скумбрия|Smoked mackerel|Копчена скумбрія|300 g|5.99
roe|2|Mätitahna|Икорная паста|Roe spread|Ікорна паста|180 g|3.29
salmon|2|Kylmäsavulohi|Слабосолёный лосось|Cold-smoked salmon|Лосось холодного копчення|150 g|6.99
crab|2|Surimipuikot|Крабовые палочки|Surimi sticks|Крабові палички|200 g|2.79
pelmeni|3|Pelmenit|Пельмени|Pelmeni dumplings|Пельмені|800 g|6.90
vareniki|3|Perunavarenikit|Вареники с картофелем|Potato dumplings|Вареники з картоплею|500 g|4.49
blini|3|Täytetyt ohukaiset|Блинчики с начинкой|Filled pancakes|Млинці з начинкою|400 g|4.99
cutlets|3|Kanapihvit|Куриные котлеты|Chicken patties|Курячі котлети|500 g|5.49
berries|3|Pakastemarjat|Замороженные ягоды|Frozen berries|Заморожені ягоди|400 g|4.29
cheesecake|3|Rahkaletut|Сырники|Curd pancakes|Сирники|400 g|4.99
buckwheat|4|Tattarisuurimot|Гречневая крупа|Buckwheat groats|Гречана крупа|900 g|3.29
rice|4|Riisi|Рис|Rice|Рис|1 kg|2.89
pasta|4|Makaroni|Макароны|Pasta|Макарони|500 g|1.89
semolina|4|Mannasuurimot|Манная крупа|Semolina|Манна крупа|500 g|1.99
oats|4|Kaurahiutaleet|Овсяные хлопья|Rolled oats|Вівсяні пластівці|500 g|1.79
barley|4|Ohrasuurimot|Перловая крупа|Pearl barley|Перлова крупа|800 g|2.49
honeycake|5|Hunajakakku|Медовик|Honey cake|Медівник|400 g|5.99
wafer|5|Vohvelit|Вафли|Wafers|Вафлі|200 g|2.29
chocolate|5|Maitosuklaa|Молочный шоколад|Milk chocolate|Молочний шоколад|100 g|1.99
halva|5|Halva|Халва|Halva|Халва|250 g|2.79
zephyr|5|Zefir-makeiset|Зефир|Zephyr sweets|Зефір|300 g|3.49
cookies|5|Keksit|Печенье|Cookies|Печиво|350 g|2.99
kvass|6|Kvassi|Квас|Kvass|Квас|1.5 l|2.49
lemonade|6|Sitruunalimonadi|Лимонад|Lemonade|Лимонад|500 ml|1.69
juice|6|Omenamehu|Яблочный сок|Apple juice|Яблучний сік|1 l|2.59
tea|6|Musta tee|Чёрный чай|Black tea|Чорний чай|100 g|3.49
mineral|6|Kivennäisvesi|Минеральная вода|Mineral water|Мінеральна вода|1.5 l|1.29
berrydrink|6|Marjajuoma|Морс|Berry drink|Ягідний морс|1 l|2.89
pickles|7|Maustekurkut|Маринованные огурцы|Pickled cucumbers|Мариновані огірки|680 g|3.49
sauerkraut|7|Hapankaali|Квашеная капуста|Sauerkraut|Квашена капуста|500 g|2.99
adjika|7|Adjika-kastike|Аджика|Adjika sauce|Аджика|200 g|2.79
mustard|7|Sinappi|Горчица|Mustard|Гірчиця|180 g|1.69
jam|7|Marjahillo|Ягодный джем|Berry jam|Ягідний джем|350 g|3.29
peas|7|Säilykeherneet|Зелёный горошек|Canned peas|Консервований горошок|400 g|1.59`;
const PRODUCTS = DEMO_ROWS.split("\n").map((line, i) => {
  const [id, category, fi, ru, en, uk, weight, price] = line.split("|");
  return {
    id,
    category: Number(category),
    name: { FI: fi, RU: ru, EN: en, UA: uk },
    weight,
    priceCents: Math.round(Number(price) * 100),
    image: null,
    ingredients: null,
    nutrition: null,
    stock: Object.fromEntries(
      ["Kajaani", "Iisalmi", "Kokkola", "Kuopio", "Jyväskylä"].map(
        (city, j) => [
          city,
          (i * 3 + j * 5) % 11 < 2 ? 0 : 3 + ((i * 7 + j * 3) % 17),
        ],
      ),
    ),
  };
});
// Package prices from Baltic Market reel DhFS74HIgKz. Store quantities not supplied.
const reelProducts = [
  ["podravka", 4, "Podravka-kasviskeitto", "Овощной суп Podravka", "Podravka vegetable soup", "Овочевий суп Podravka", "52 g", 170],
  ["vici-pink", 2, "VIČI Rosé -sillifilee", "Розовое филе сельди VIČI", "VIČI pink herring fillets", "Рожеве філе оселедця VIČI", "240 g", 500],
  ["kukhovar", 4, "Kukhovar-kananuudelit", "Вермишель «Куховар» с курицей", "Kukhovar chicken noodles", "Вермішель «Куховар» з куркою", "60 g", 90],
  ["vici-oil", 2, "VIČI-sillifilee öljyssä", "Филе сельди VIČI в масле", "VIČI herring fillets in oil", "Філе оселедця VIČI в олії", "240 g", 480],
];
for (const [id, category, FI, RU, EN, UA, weight, priceCents] of reelProducts) {
  PRODUCTS.push({
    id, category, name: { FI, RU, EN, UA }, weight, priceCents,
    image: "assets/products/" + id + ".webp", stock: null,
  });
}
const CATEGORIES = [
  ["Maitotuotteet", "Молочные продукты", "Dairy", "Молочні продукти"],
  ["Lihatuotteet", "Мясо и колбасы", "Meat & deli", "М’ясо та ковбаси"],
  ["Kala", "Рыба", "Seafood", "Риба"],
  ["Pakasteet", "Заморозка", "Frozen", "Заморожені продукти"],
  [
    "Viljat ja pasta",
    "Крупы и макароны",
    "Grains & pasta",
    "Крупи та макарони",
  ],
  ["Makeiset", "Сладости", "Sweets", "Солодощі"],
  ["Juomat", "Напитки", "Drinks", "Напої"],
  [
    "Säilykkeet ja kastikkeet",
    "Консервы и соусы",
    "Preserves & sauces",
    "Консерви та соуси",
  ],
];
