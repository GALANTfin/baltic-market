// Illustrative storefront data only. Replace with each supplier's label before sales.
// Language order matches t(): FI, RU, EN, UA. Nutrition per 100 g (lemonade per 100 ml):
// kcal, protein, fat, carbohydrate, saturates, sugars, salt.
const homeSelection = {
  weekly: ["wafer", "lemonade", "sauerkraut", "sprats"],
  popular: ["condensed", "doctor", "pelmeni", "buckwheat"],
};
const sampleFoods = {
  wafer: {
    values: [514, 6, 26, 64, 13, 32, 0.32],
    ingredients: [
      "Vehnäjauho, sokeri, kasvirasva, herajauhe, soijalesitiini, vanilja.",
      "Пшеничная мука, сахар, растительный жир, сухая молочная сыворотка, соевый лецитин, ваниль.",
      "Wheat flour, sugar, vegetable fat, whey powder, soy lecithin, vanilla.",
      "Пшеничне борошно, цукор, рослинний жир, суха молочна сироватка, соєвий лецитин, ваніль.",
    ],
    allergens: [
      "Vehnä (gluteeni), maito, soija",
      "Пшеница (глютен), молоко, соя",
      "Wheat (gluten), milk, soy",
      "Пшениця (глютен), молоко, соя",
    ],
    storage: [
      "Säilytä kuivassa ja sulje pakkaus tiiviisti avaamisen jälkeen.",
      "Хранить в сухом месте. После вскрытия плотно закрывать упаковку.",
      "Store in a dry place. Reseal tightly after opening.",
      "Зберігати в сухому місці. Після відкриття щільно закривати упаковку.",
    ],
  },
  lemonade: {
    values: [38, 0, 0, 9.5, 0, 9.5, 0.01],
    ingredients: [
      "Hiilihapotettu vesi, sokeri, sitruunamehu, sitruunahappo, luontainen sitruuna-aromi.",
      "Газированная вода, сахар, лимонный сок, лимонная кислота, натуральный лимонный ароматизатор.",
      "Carbonated water, sugar, lemon juice, citric acid, natural lemon flavouring.",
      "Газована вода, цукор, лимонний сік, лимонна кислота, натуральний лимонний ароматизатор.",
    ],
    storage: [
      "Suojaa auringonvalolta. Säilytä avattuna jääkaapissa korkki suljettuna.",
      "Беречь от солнечного света. Открытую бутылку хранить в холодильнике с закрытой крышкой.",
      "Keep away from sunlight. Refrigerate after opening with the cap on.",
      "Берегти від сонячного світла. Відкриту пляшку зберігати в холодильнику із закритою кришкою.",
    ],
  },
  sauerkraut: {
    values: [21, 1, 0.1, 3, 0, 2, 1.5],
    ingredients: [
      "Valkokaali, porkkana, suola.",
      "Белокочанная капуста, морковь, соль.",
      "White cabbage, carrots, salt.",
      "Білокачанна капуста, морква, сіль.",
    ],
    storage: [
      "Säilytä jääkaapissa omassa liemessään. Käytä puhtaita ottimia.",
      "Хранить в холодильнике в рассоле. Брать чистыми приборами.",
      "Keep refrigerated in brine. Use clean utensils.",
      "Зберігати в холодильнику в розсолі. Брати чистими приборами.",
    ],
  },
  sprats: {
    values: [318, 17, 27.8, 0, 5, 0, 1.4],
    ingredients: [
      "Savustettu kilohaili, rypsiöljy, suola.",
      "Копчёная килька, рапсовое масло, соль.",
      "Smoked sprats, rapeseed oil, salt.",
      "Копчена кілька, ріпакова олія, сіль.",
    ],
    allergens: [
      "Kala (kilohaili)",
      "Рыба (килька)",
      "Fish (sprat)",
      "Риба (кілька)",
    ],
    storage: [
      "Säilytä kuivassa. Siirrä avattu tuote kannelliseen astiaan ja säilytä jääkaapissa.",
      "Хранить в сухом месте. После вскрытия переложить в ёмкость с крышкой и убрать в холодильник.",
      "Store in a dry place. Once opened, transfer to a covered container and refrigerate.",
      "Зберігати в сухому місці. Після відкриття перекласти в ємність із кришкою й поставити в холодильник.",
    ],
  },
  condensed: {
    values: [321, 7.5, 8.5, 53.6, 5.5, 53.6, 0.25],
    ingredients: [
      "Täysmaito, sokeri.",
      "Цельное молоко, сахар.",
      "Whole milk, sugar.",
      "Незбиране молоко, цукор.",
    ],
    allergens: ["Maito", "Молоко", "Milk", "Молоко"],
    storage: [
      "Säilytä viileässä ja kuivassa. Säilytä avattuna jääkaapissa suljetussa astiassa.",
      "Хранить в сухом прохладном месте. После вскрытия хранить в закрытой ёмкости в холодильнике.",
      "Keep in a cool, dry place. Once opened, refrigerate in a sealed container.",
      "Зберігати в сухому прохолодному місці. Після відкриття зберігати в закритій ємності в холодильнику.",
    ],
  },
  doctor: {
    values: [252, 13, 22, 0.5, 8.5, 0.5, 2],
    ingredients: [
      "Sianliha, naudanliha, vesi, kananmuna, maitojauhe, suola, sokeri, muskottipähkinä.",
      "Свинина, говядина, вода, яйцо, сухое молоко, соль, сахар, мускатный орех.",
      "Pork, beef, water, egg, milk powder, salt, sugar, nutmeg.",
      "Свинина, яловичина, вода, яйце, сухе молоко, сіль, цукор, мускатний горіх.",
    ],
    allergens: [
      "Kananmuna, maito",
      "Яйцо, молоко",
      "Egg, milk",
      "Яйце, молоко",
    ],
    storage: [
      "Säilytä jääkaapissa. Suojaa leikkauspinta avaamisen jälkeen.",
      "Хранить в холодильнике. После вскрытия закрывать место среза.",
      "Keep refrigerated. Cover the cut surface after opening.",
      "Зберігати в холодильнику. Після відкриття закривати місце зрізу.",
    ],
  },
  pelmeni: {
    values: [248, 11, 12, 24, 4.5, 1.2, 1.2],
    ingredients: [
      "Taikina: vehnäjauho, vesi, kananmuna, suola. Täyte: sianliha, naudanliha, sipuli, suola, mustapippuri.",
      "Тесто: пшеничная мука, вода, яйцо, соль. Начинка: свинина, говядина, лук, соль, чёрный перец.",
      "Dough: wheat flour, water, egg, salt. Filling: pork, beef, onion, salt, black pepper.",
      "Тісто: пшеничне борошно, вода, яйце, сіль. Начинка: свинина, яловичина, цибуля, сіль, чорний перець.",
    ],
    allergens: [
      "Vehnä (gluteeni), kananmuna",
      "Пшеница (глютен), яйцо",
      "Wheat (gluten), egg",
      "Пшениця (глютен), яйце",
    ],
    storage: [
      "Pakaste. Säilytä −18 °C:ssa tai kylmemmässä. Kypsennä pakkauksen ohjeen mukaan.",
      "Замороженный продукт. Хранить при −18 °C или ниже. Готовить по инструкции на упаковке.",
      "Keep frozen at −18 °C or colder. Cook as directed on the package.",
      "Заморожений продукт. Зберігати за температури −18 °C або нижче. Готувати за інструкцією на упаковці.",
    ],
  },
  buckwheat: {
    values: [343, 13, 3.4, 64, 0.7, 1, 0.01],
    ingredients: [
      "Paahdettu tattari.",
      "Обжаренная гречневая крупа.",
      "Roasted buckwheat groats.",
      "Обсмажена гречана крупа.",
    ],
    storage: [
      "Säilytä kuivassa ja suljetussa astiassa erillään voimakkaista tuoksuista.",
      "Хранить в сухом месте в закрытой ёмкости вдали от продуктов с сильным запахом.",
      "Store in a sealed container in a dry place away from strong odours.",
      "Зберігати в сухому місці в закритій ємності подалі від продуктів із сильним запахом.",
    ],
  },
};
for (const p of PRODUCTS)
  if (sampleFoods[p.id]) p.image = "assets/products/" + p.id + ".webp";
function foodPanel(p) {
  const food = sampleFoods[p.id];
  if (!food)
    return (
      "<p>" +
      t(
        "Ainesosat, allergeenit ja ravintoarvot lisätään myöhemmin.",
        "Состав, аллергены и КБЖУ будут добавлены позже.",
        "Ingredients, allergens and nutrition information will be added later.",
        "Склад, алергени та поживну цінність додамо згодом.",
      ) +
      "</p>"
    );
  const unit = packageLabel(p.id === "lemonade" ? "100 ml" : "100 g");
  const num = (n) =>
    n.toLocaleString(lang === "UA" ? "uk" : lang.toLowerCase(), {
      maximumFractionDigits: 2,
    });
  const grams = t("g", "г", "g", "г");
  const labels = [
    t("kcal", "ккал", "kcal", "ккал"),
    t("Proteiini", "Белки", "Protein", "Білки"),
    t("Rasva", "Жиры", "Fat", "Жири"),
    t("Hiilihydraatit", "Углеводы", "Carbs", "Вуглеводи"),
    t(
      "Tyydyttynyttä rasvaa",
      "Насыщенные жиры",
      "Saturated fat",
      "Насичені жири",
    ),
    t("Sokereita", "Сахара", "Sugars", "Цукри"),
    t("Suola", "Соль", "Salt", "Сіль"),
  ];
  const facts = food.values.map(
    (n, i) =>
      `<div><dt>${labels[i]}</dt><dd>${num(n)}${i ? " " + grams : ""}</dd></div>`,
  );
  return `<div class="food-panel">
 <p class="sample-info">${t("Esimerkkikuva ja -tiedot. Tarkista ainesosat, allergeenit ja säilytysohjeet pakkauksesta.", "Фото и данные приведены для примера. Состав, аллергены и условия хранения сверяйте с упаковкой.", "Illustrative photo and sample data. Check the package for ingredients, allergens and storage instructions.", "Фото й дані наведено для прикладу. Склад, алергени й умови зберігання перевіряйте на упаковці.")}</p>
 <h4>${t("Ravintoarvot", "Пищевая ценность", "Nutrition", "Поживна цінність")} <span>/ ${unit}</span></h4>
 <dl class="macros">${facts.slice(0, 4).join("")}</dl>
 <dl class="micro"><div><dt>${t("Energia", "Энергия", "Energy", "Енергія")}</dt><dd>${Math.round(food.values[0] * 4.184)} ${t("kJ", "кДж", "kJ", "кДж")}</dd></div>${facts.slice(4).join("")}</dl>
 <h4>${t("Ainesosat", "Состав", "Ingredients", "Склад")}</h4><p>${t(...food.ingredients)}</p>
 <h4>${t("Allergeenit", "Аллергены", "Allergens", "Алергени")}</h4><p>${food.allergens ? t(...food.allergens) : t("Tarkista pakkauksesta.", "Уточняйте по маркировке на упаковке.", "Check the product label.", "Перевірте маркування на упаковці.")}</p>
 <h4>${t("Säilytys", "Хранение", "Storage", "Зберігання")}</h4><p>${t(...food.storage)}</p></div>`;
}
